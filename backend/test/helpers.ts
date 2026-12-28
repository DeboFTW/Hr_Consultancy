import { createClient } from '@supabase/supabase-js'
import { inject } from 'vitest'
import type { Role } from '../src/config/permissions'
import type { Env, RateLimiter } from '../src/config/env'
import { app } from '../src/index'
import { SITEVERIFY } from '../src/middleware/turnstile'
import { adminClient, publicClient, userClient } from '../src/utils/supabase'

export const stack = inject('stack')
export const SITE = 'http://localhost:8787'
export const PASSWORD = 'Test-password-123'

const unlimited: RateLimiter = { limit: async () => ({ success: true }) }

export const env: Env = {
  SUPABASE_URL: stack.url,
  SUPABASE_PUBLISHABLE_KEY: stack.publishableKey,
  SUPABASE_SECRET_KEY: stack.secretKey,
  SITE_URL: 'http://localhost:5173',
  TURNSTILE_SECRET_KEY: 'test-secret',
  LOGIN_LIMITER: unlimited,
  PUBLIC_LIMITER: unlimited,
}

/** A token the stubbed Turnstile check accepts. Anything else is refused. */
export const HUMAN = 'human-token'
const realFetch = globalThis.fetch
globalThis.fetch = ((input, init) =>
  String(input) === SITEVERIFY
    ? Promise.resolve(Response.json({ success: (init?.body as URLSearchParams).get('response') === HUMAN }))
    : realFetch(input, init)) as typeof fetch

export const admin = () => adminClient(env)
export const anon = () => publicClient(env)

export function call(path: string, init: { method?: string; body?: unknown; cookie?: string; origin?: string | null } = {}, bindings = env) {
  const { method = 'GET', body, cookie, origin = SITE } = init
  const headers: Record<string, string> = {}
  if (origin) headers.origin = origin
  if (cookie) headers.cookie = cookie
  if (body !== undefined) headers['content-type'] = 'application/json'
  return app.request(`${SITE}/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, bindings)
}

export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ')

const created: string[] = []

export async function createStaff(role: Role | null, active = true) {
  const email = `${role ?? 'norole'}-${crypto.randomUUID().slice(0, 8)}@test.local`
  const db = admin()
  const { data, error } = await db.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true })
  if (error) throw error
  const id = data.user.id
  created.push(id)
  if (role) {
    await ok(db.from('profiles').insert({ id, email, full_name: `Test ${role}`, active }))
    const { id: roleId } = await ok(db.from('roles').select('id').eq('key', role).single())
    await ok(db.from('user_roles').insert({ user_id: id, role_id: roleId }))
  }
  return { id, email }
}

export async function removeStaff() {
  for (const id of created.splice(0)) await admin().auth.admin.deleteUser(id)
}

/** A database client acting as this user, as the API does for staff requests. */
export async function signedInClient(email: string) {
  const auth = createClient(stack.url, stack.publishableKey, { auth: { persistSession: false } }).auth
  const { data, error } = await auth.signInWithPassword({ email, password: PASSWORD })
  if (error) throw error
  return userClient(env, data.session.access_token)
}

export async function login(email: string, password = PASSWORD) {
  return call('/auth/login', { method: 'POST', body: { email, password } })
}

export async function ok<T>(query: PromiseLike<{ data: T; error: unknown }>): Promise<NonNullable<T>> {
  const { data, error } = await query
  if (error) throw error
  return data as NonNullable<T>
}
