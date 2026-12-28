import { Hono } from 'hono'
import { z } from 'zod'
import { clearSession, findStaff, requireStaff, setSession, type AuthEnv } from '../../middleware/auth'
import { clientIp, enforceLimit } from '../../middleware/security'
import { ApiError, parseBody } from '../../utils/errors'
import { adminClient, publicClient } from '../../utils/supabase'

const email = z.email('Enter a valid email address.').max(254).transform((v) => v.toLowerCase())
const newPassword = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .max(72)
  .regex(/[a-z]/i, 'Include a letter.')
  .regex(/\d/, 'Include a number.')

const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password.').max(72) })
const forgotSchema = z.object({ email })
const resetSchema = z.object({ accessToken: z.string().min(1).max(4000), password: newPassword })

// The token has already been verified by Supabase when this is read.
function signInMethods(token: string): string[] {
  const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  return (payload.amr ?? []).map((m: { method: string }) => m.method)
}

export const authRoutes = new Hono<AuthEnv>()
  .post('/login', async (c) => {
    const body = await parseBody(c.req, loginSchema)
    await enforceLimit(c.env.LOGIN_LIMITER, `login:${clientIp((n) => c.req.header(n))}:${body.email}`)

    const { data } = await publicClient(c.env).auth.signInWithPassword(body)
    const staff = data.user ? await findStaff(c.env, data.user.id) : null
    // One message for every failure, so it cannot be used to discover accounts.
    if (!data.session || !staff) throw new ApiError(401, 'Wrong email or password.')

    setSession(c, data.session)
    return c.json({ staff })
  })
  .post('/logout', requireStaff, async (c) => {
    await adminClient(c.env).auth.admin.signOut(c.get('token'), 'local')
    clearSession(c)
    return c.json({ ok: true })
  })
  .get('/me', requireStaff, (c) => c.json({ staff: c.get('staff') }))
  .post('/forgot-password', async (c) => {
    const body = await parseBody(c.req, forgotSchema)
    await enforceLimit(c.env.LOGIN_LIMITER, `forgot:${clientIp((n) => c.req.header(n))}`)
    const { error } = await publicClient(c.env).auth.resetPasswordForEmail(body.email, {
      redirectTo: `${c.env.SITE_URL}/admin/reset-password`,
    })
    if (error) console.error('Password reset email failed:', error.message)
    return c.json({ ok: true })
  })
  .post('/reset-password', async (c) => {
    const body = await parseBody(c.req, resetSchema)
    await enforceLimit(c.env.LOGIN_LIMITER, `reset:${clientIp((n) => c.req.header(n))}`)

    const { data } = await publicClient(c.env).auth.getUser(body.accessToken)
    // Only a session opened from an email link may set a password without the old one.
    if (!data.user || !signInMethods(body.accessToken).some((m) => m === 'otp' || m === 'recovery')) {
      throw new ApiError(400, 'This reset link is invalid or has expired.')
    }
    const admin = adminClient(c.env)
    const { error } = await admin.auth.admin.updateUserById(data.user.id, { password: body.password })
    if (error) throw new ApiError(400, 'That password was not accepted. Choose a different one.')
    await admin.auth.admin.signOut(body.accessToken, 'global')
    clearSession(c)
    return c.json({ ok: true })
  })
