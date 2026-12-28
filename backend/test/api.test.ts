import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { admin, call, cookiesFrom, createStaff, env, login, ok, PASSWORD, removeStaff, stack } from './helpers'

let hr: { id: string; email: string }
beforeAll(async () => {
  hr = await createStaff('hr_admin')
})
afterAll(removeStaff)

describe('public API', () => {
  it('serves homepage content with safe headers', async () => {
    const res = await call('/public/home')
    expect(res.status).toBe(200)
    expect(res.headers.get('x-content-type-options')).toBe('nosniff')
    expect(res.headers.get('content-security-policy')).toContain("default-src 'none'")
    expect(res.headers.get('access-control-allow-origin')).toBeNull()
    const body = (await res.json()) as any
    expect(body.settings.companyName).toBe('DB HR & Recruitment')
    expect(body.industries).toHaveLength(18)
    expect(body.slides).toHaveLength(3)
    // Private settings are not exposed.
    expect(JSON.stringify(body)).not.toContain('retention')
  })

  it('returns a plain 404 for unknown routes', async () => {
    const res = await call('/nope')
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'Not found.' })
  })

  it('blocks changes from other origins or with no origin', async () => {
    for (const origin of ['https://evil.example', null]) {
      const res = await call('/auth/login', { method: 'POST', body: { email: hr.email, password: PASSWORD }, origin })
      expect(res.status).toBe(403)
      expect(res.headers.getSetCookie()).toHaveLength(0)
    }
  })

  it('rejects invalid and oversized bodies', async () => {
    expect((await call('/auth/login', { method: 'POST', body: { email: 'x' } })).status).toBe(400)
    expect((await call('/auth/login', { method: 'POST', body: { email: 'x'.repeat(40_000) } })).status).toBe(413)
  })
})

describe('staff sign-in', () => {
  it('sets HTTP-only, Secure, SameSite cookies and reports the role', async () => {
    const res = await login(hr.email.toUpperCase())
    expect(res.status).toBe(200)
    const cookies = res.headers.getSetCookie()
    expect(cookies).toHaveLength(2)
    for (const c of cookies) {
      for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api']) expect(c).toContain(flag)
    }
    expect(await res.json()).toMatchObject({ staff: { email: hr.email, roles: ['hr_admin'] } })

    const me = await call('/auth/me', { cookie: cookiesFrom(res) })
    expect(me.status).toBe(200)
  })

  it('gives one message for a wrong password, unknown, roleless and deactivated users', async () => {
    const roleless = await createStaff(null)
    const inactive = await createStaff('recruiter', false)
    for (const [email, password] of [[hr.email, 'wrong-password'], ['ghost@test.local', PASSWORD], [roleless.email, PASSWORD], [inactive.email, PASSWORD]]) {
      const res = await login(email, password)
      expect(res.status).toBe(401)
      expect(await res.json()).toEqual({ error: 'Wrong email or password.' })
    }
  })

  it('requires a session', async () => {
    expect((await call('/auth/me')).status).toBe(401)
    expect((await call('/auth/me', { cookie: 'hr_access=forged' })).status).toBe(401)
  })

  it('refreshes an expired access token from the refresh cookie', async () => {
    const cookie = cookiesFrom(await login(hr.email))
    const refreshOnly = cookie.split('; ').find((c) => c.startsWith('hr_refresh='))!
    const res = await call('/auth/me', { cookie: refreshOnly })
    expect(res.status).toBe(200)
    expect(cookiesFrom(res)).toContain('hr_access=')
  })

  it('stops a deactivated user at once', async () => {
    const user = await createStaff('recruiter')
    const cookie = cookiesFrom(await login(user.email))
    await ok(admin().from('profiles').update({ active: false }).eq('id', user.id))
    expect((await call('/auth/me', { cookie })).status).toBe(401)
  })

  it('logout ends the session, including the refresh token', async () => {
    const cookie = cookiesFrom(await login(hr.email))
    const res = await call('/auth/logout', { method: 'POST', cookie })
    expect(res.status).toBe(200)
    expect(res.headers.getSetCookie().join()).toMatch(/hr_refresh=;/)
    const refreshOnly = cookie.split('; ').find((c) => c.startsWith('hr_refresh='))!
    expect((await call('/auth/me', { cookie: refreshOnly })).status).toBe(401)
  })

  it('returns 429 when the rate limit is reached', async () => {
    const limited = { ...env, LOGIN_LIMITER: { limit: async () => ({ success: false }) } }
    const res = await call('/auth/login', { method: 'POST', body: { email: hr.email, password: PASSWORD } }, limited)
    expect(res.status).toBe(429)
  })
})

describe('password reset', () => {
  it('emails a link that sets a new password', async () => {
    const user = await createStaff('recruiter')
    const res = await call('/auth/forgot-password', { method: 'POST', body: { email: user.email } })
    expect(res.status).toBe(200)

    let id = ''
    for (let i = 0; i < 20 && !id; i++) {
      await new Promise((r) => setTimeout(r, 250))
      const search = (await (await fetch(`${stack.mailUrl}/api/v1/search?query=${encodeURIComponent(`to:${user.email}`)}`)).json()) as any
      id = search.messages[0]?.ID ?? ''
    }
    const message = (await (await fetch(`${stack.mailUrl}/api/v1/message/${id}`)).json()) as any
    const link = /href="([^"]+)"/.exec(message.HTML)![1].replace(/&amp;/g, '&')
    const location = (await fetch(link, { redirect: 'manual' })).headers.get('location')!
    expect(location).toContain('http://localhost:5173/admin/reset-password#')
    const accessToken = new URLSearchParams(location.split('#')[1]).get('access_token')!

    const weak = await call('/auth/reset-password', { method: 'POST', body: { accessToken, password: 'short' } })
    expect(weak.status).toBe(400)
    const done = await call('/auth/reset-password', { method: 'POST', body: { accessToken, password: 'Brand-new-pass-9' } })
    expect(done.status).toBe(200)
    expect((await login(user.email, 'Brand-new-pass-9')).status).toBe(200)
    expect((await login(user.email, PASSWORD)).status).toBe(401)
  })

  it('does not reveal whether an email exists', async () => {
    const res = await call('/auth/forgot-password', { method: 'POST', body: { email: 'ghost@test.local' } })
    expect(await res.json()).toEqual({ ok: true })
  })

  it('refuses an ordinary sign-in token as a reset token', async () => {
    const cookie = cookiesFrom(await login(hr.email))
    const accessToken = /hr_access=([^;]+)/.exec(cookie)![1]
    const res = await call('/auth/reset-password', { method: 'POST', body: { accessToken, password: 'Brand-new-pass-9' } })
    expect(res.status).toBe(400)
  })
})
