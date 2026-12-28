import { Hono } from 'hono'
import { z } from 'zod'
import { roleNames, type Role } from '../../../../shared/admin'
import type { Env } from '../../config/env'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import { audit, found, uuid } from './common'

const roles = z.array(z.enum(Object.keys(roleNames) as [Role])).min(1, 'Choose at least one role.').max(3)
const name = z.string().trim().min(1, 'Enter a name.').max(120)

/** Shown to the Super Admin once. The person changes it with "Forgot password". */
function temporaryPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(15))
  return `${btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_')}7a`
}

async function setRoles(env: Env, userId: string, keys: Role[]) {
  const db = adminClient(env)
  const ids = unwrap(await db.from('roles').select('id').in('key', keys))
  unwrap(await db.from('user_roles').delete().eq('user_id', userId).select('id'))
  unwrap(await db.from('user_roles').insert(ids.map((r) => ({ user_id: userId, role_id: r.id }))).select('id'))
}

export const userRoutes = new Hono<AuthEnv>()
  .use(requirePermission('users.manage'))
  .get('/', async (c) => {
    const rows = unwrap(await c.get('db').from('profiles').select('id, full_name, email, active, user_roles(roles(key))').order('full_name'))
    return c.json({
      items: rows.map(({ user_roles, ...p }: any) => ({ ...p, roles: user_roles.map((r: any) => r.roles.key) })),
    })
  })
  .post('/', async (c) => {
    const body = await parseBody(c.req, z.object({ full_name: name, email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')), roles }))
    const db = adminClient(c.env)
    const password = temporaryPassword()
    const { data, error } = await db.auth.admin.createUser({ email: body.email, password, email_confirm: true })
    if (error?.code === 'email_exists') throw new ApiError(409, 'An account with that email already exists.')
    if (error) throw error
    const id = data.user.id
    try {
      unwrap(await db.from('profiles').insert({ id, email: body.email, full_name: body.full_name }).select('id'))
      await setRoles(c.env, id, body.roles)
    } catch (failure) {
      await db.auth.admin.deleteUser(id) // no half-made accounts
      throw failure
    }
    await audit(c, 'user.create', 'user', id, { roles: body.roles })
    return c.json({ id, password }, 201)
  })
  .put('/:id', async (c) => {
    const id = uuid(c.req.param('id'))
    const body = await parseBody(c.req, z.object({ full_name: name, active: z.boolean(), roles }))
    // Stops the last Super Admin locking everyone out.
    if (id === c.get('staff').id && (!body.active || !body.roles.includes('super_admin'))) {
      throw new ApiError(400, 'You cannot deactivate yourself or remove your own Super Admin role.')
    }
    found(await adminClient(c.env).from('profiles').update({ full_name: body.full_name, active: body.active }).eq('id', id).select('id').maybeSingle())
    await setRoles(c.env, id, body.roles)
    await audit(c, 'user.edit', 'user', id, { roles: body.roles, active: body.active })
    return c.json({ ok: true })
  })
  .post('/:id/password', async (c) => {
    const id = uuid(c.req.param('id'))
    found(await c.get('db').from('profiles').select('id').eq('id', id).maybeSingle())
    const password = temporaryPassword()
    const { error } = await adminClient(c.env).auth.admin.updateUserById(id, { password })
    if (error) throw error
    await audit(c, 'user.password_reset', 'user', id)
    return c.json({ password })
  })
