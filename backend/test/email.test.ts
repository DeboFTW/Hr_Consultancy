import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { RESEND } from '../src/modules/email/send'
import { admin, call, cookiesFrom, createStaff, env, HUMAN, login, ok, removeStaff } from './helpers'

const tag = crypto.randomUUID().slice(0, 8)
const email = `mail-${tag}@test.local`
const mailing = { ...env, RESEND_API_KEY: 'test-key', ADMIN_ALERT_EMAIL: 'alerts@company.test' }

const sent: { to: string[]; subject: string; html: string }[] = []
let answer = () => Promise.resolve(Response.json({ id: 'x' }))
const realFetch = globalThis.fetch
beforeAll(() => {
  globalThis.fetch = ((input, init) => {
    if (String(input) !== RESEND) return realFetch(input, init)
    sent.push(JSON.parse(String(init?.body)))
    return answer()
  }) as typeof fetch
})
afterAll(async () => {
  globalThis.fetch = realFetch
  const db = admin()
  await db.from('enquiries').delete().eq('email', email)
  await db.from('job_applications').delete().eq('id', ids.application)
  await db.from('candidates').delete().eq('id', ids.candidate)
  await db.from('jobs').delete().eq('id', ids.job)
  await removeStaff()
})

const ids: Record<string, string> = {}
const contact = { name: '<b>A Person</b>', phone: '+91 98765 43210', email, subject: 'Hello', message: 'Private words', turnstileToken: HUMAN }
const send = (bindings: typeof env) => call('/forms/contact', { method: 'POST', body: contact }, bindings)

describe('staff alerts', () => {
  it('escapes the name and leaves out contact details and the message', async () => {
    sent.length = 0
    expect((await send(mailing)).status).toBe(201)
    expect(sent).toHaveLength(1)
    expect(sent[0].to).toEqual(['alerts@company.test'])
    expect(sent[0].html).toContain('&lt;b&gt;A Person&lt;/b&gt;')
    expect(sent[0].html).not.toMatch(/Private words|98765|@test\.local/)
  })

  it('keeps the submission when email fails or is not set up', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const failure of [() => Promise.resolve(new Response('no', { status: 500 })), () => Promise.reject(new Error('offline'))]) {
      answer = failure
      expect((await send(mailing)).status).toBe(201)
    }
    expect(log).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(log.mock.calls)).not.toContain(email)
    answer = () => Promise.resolve(Response.json({ id: 'x' }))
    sent.length = 0
    expect((await send(env)).status).toBe(201)
    expect(sent).toHaveLength(0)
    log.mockRestore()
    expect(await ok(admin().from('enquiries').select('id').eq('email', email))).toHaveLength(4)
  })
})

describe('candidate emails', () => {
  it('are sent only when the setting is on', async () => {
    const db = admin()
    ids.job = (await ok(db.from('jobs').insert({ title: `Mail job ${tag}`, location: 'Pune', employment_type: 'full_time', status: 'published' }).select('id').single())).id
    ids.candidate = (await ok(db.from('candidates').insert({ full_name: 'A Candidate', email, mobile: '9876543210' }).select('id').single())).id
    ids.application = (await ok(db.from('job_applications').insert({ job_id: ids.job, candidate_id: ids.candidate, email_normalised: email }).select('id').single())).id

    const staff = await createStaff('hr_admin')
    const cookie = cookiesFrom(await login(staff.email))
    const setStatus = (status: string) =>
      call(`/admin/applications/${ids.application}/status`, { method: 'POST', body: { status }, cookie }, mailing)
    const toggle = (value: boolean) => ok(db.from('website_settings').update({ value }).eq('key', 'candidate_emails').select('key'))

    sent.length = 0
    expect((await setStatus('shortlisted')).status).toBe(200)
    expect(sent).toHaveLength(0)

    await toggle(true)
    try {
      expect((await setStatus('rejected')).status).toBe(200)
      expect((await setStatus('rejected')).status).toBe(200) // unchanged: no second email
      expect(sent).toHaveLength(1)
      expect(sent[0].to).toEqual([email])
      expect(sent[0].subject).toBe(`Update on your application: Mail job ${tag}`)
      const res = await call(`/admin/applications/${ids.application}/interviews`, {
        method: 'POST', cookie, body: { date: '2027-03-01', time: '10:30', time_zone: 'Asia/Kolkata', mode: 'video', location: '', interviewer: 'R. Sen' },
      }, mailing)
      expect(res.status).toBe(201)
      expect(sent[1].html).toContain('2027-03-01')
    } finally {
      await toggle(false)
    }
  })
})
