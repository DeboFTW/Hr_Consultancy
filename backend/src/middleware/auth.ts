import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { Context, MiddlewareHandler } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { Env } from '../config/env'
import { can, type Permission, type Role } from '../config/permissions'
import { ApiError } from '../utils/errors'
import { adminClient, publicClient, userClient } from '../utils/supabase'

export interface Staff {
  id: string
  email: string
  name: string
  roles: Role[]
}

export type AuthEnv = { Bindings: Env; Variables: { staff: Staff; db: SupabaseClient; token: string } }

const cookie = { path: '/api', httpOnly: true, secure: true, sameSite: 'Strict' } as const
export const ACCESS = 'hr_access'
export const REFRESH = 'hr_refresh'

export function setSession(c: Context, session: { access_token: string; refresh_token: string; expires_in: number }) {
  setCookie(c, ACCESS, session.access_token, { ...cookie, maxAge: session.expires_in })
  setCookie(c, REFRESH, session.refresh_token, { ...cookie, maxAge: 60 * 60 * 24 * 7 })
}

export function clearSession(c: Context) {
  deleteCookie(c, ACCESS, cookie)
  deleteCookie(c, REFRESH, cookie)
}

/** The staff record for a user, or null if they are inactive or have no role. */
export async function findStaff(env: Env, userId: string): Promise<Staff | null> {
  const { data: profile, error } = await adminClient(env)
    .from('profiles')
    .select('full_name, email, active, user_roles(roles(key))')
    .eq('id', userId)
    .maybeSingle<{ full_name: string; email: string; active: boolean; user_roles: { roles: { key: Role } }[] }>()
  if (error) throw error
  if (!profile || !profile.active) return null
  const roles = profile.user_roles.map((r) => r.roles.key)
  return roles.length ? { id: userId, email: profile.email, name: profile.full_name, roles } : null
}

/** Verifies the session with Supabase on every request, refreshing it if it expired. */
export const requireStaff: MiddlewareHandler<AuthEnv> = async (c, next) => {
  const auth = publicClient(c.env).auth
  let token = getCookie(c, ACCESS)
  let user: User | null = token ? (await auth.getUser(token)).data.user : null

  const refresh = getCookie(c, REFRESH)
  if (!user && refresh) {
    const { data } = await auth.refreshSession({ refresh_token: refresh })
    if (data.session) {
      setSession(c, data.session)
      token = data.session.access_token
      user = data.user
    }
  }

  const staff = user ? await findStaff(c.env, user.id) : null
  if (!staff || !token) {
    clearSession(c)
    throw new ApiError(401, 'Please sign in.')
  }
  c.set('staff', staff)
  c.set('token', token)
  c.set('db', userClient(c.env, token))
  await next()
}

export const requirePermission =
  (permission: Permission): MiddlewareHandler<AuthEnv> =>
  async (c, next) => {
    if (!can(c.get('staff').roles, permission)) throw new ApiError(403, 'Your role does not allow this.')
    await next()
  }
