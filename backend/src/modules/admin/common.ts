import type { Context } from 'hono'
import { z } from 'zod'
import { PER_PAGE } from '../../../../shared/admin'
import type { AuthEnv } from '../../middleware/auth'
import { ApiError, unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'

export type Ctx = Context<AuthEnv>

export function uuid(value: string) {
  if (!z.uuid().safeParse(value).success) throw new ApiError(404, 'Not found.')
  return value
}

export function pageRange(c: Ctx) {
  const page = z.coerce.number().int().min(1).max(10_000).catch(1).parse(c.req.query('page'))
  const from = (page - 1) * PER_PAGE
  return { page, from, to: from + PER_PAGE - 1 }
}

/** The list reply every admin table understands. A page past the end is empty, not an error. */
export function list(c: Ctx, result: { data: unknown[] | null; count: number | null; error: { code?: string } | null }, page: number) {
  if (result.error && result.error.code !== 'PGRST103') throw result.error
  return c.json({ items: result.data ?? [], total: result.count ?? 0, page, perPage: PER_PAGE })
}

/** The row, or a 404. Row Level Security hides what the person may not see. */
export function found<T>({ data, error }: { data: T; error: unknown }): NonNullable<T> {
  if (error) throw error
  if (!data) throw new ApiError(404, 'Not found.')
  return data as NonNullable<T>
}

/** Who did what. Store ids and field names only, never personal details. */
export async function audit(c: Ctx, action: string, entity: string, entityId: string | null, meta: object = {}) {
  unwrap(
    await adminClient(c.env)
      .from('audit_log')
      .insert({ actor_id: c.get('staff').id, action, entity, entity_id: entityId, meta })
      .select('id'),
  )
}
