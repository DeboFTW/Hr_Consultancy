import { Hono } from 'hono'
import { z } from 'zod'
import { enquiryKinds, enquiryStatuses } from '../../../../shared/admin'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { ApiError, parseBody } from '../../utils/errors'
import { contains } from '../../utils/search'
import { audit, found, list, pageRange, uuid } from './common'

/** Which table holds this kind of enquiry. */
function table(kind: string) {
  if (!(kind in enquiryKinds)) throw new ApiError(404, 'Not found.')
  return kind === 'consultation' ? 'consultation_requests' : 'enquiries'
}

export const enquiryRoutes = new Hono<AuthEnv>()
  .use(requirePermission('enquiries.manage'))
  .get('/', async (c) => {
    const { page, from, to } = pageRange(c)
    const { q = '', status, kind } = c.req.query()
    let query = c.get('db').from('staff_enquiries').select('*', { count: 'exact' })
    if (q.trim()) query = query.ilike('name', contains(q.trim().slice(0, 100)))
    if (status && status in enquiryStatuses) query = query.eq('status', status)
    if (kind && kind in enquiryKinds) query = query.eq('kind', kind)
    return list(c, await query.order('created_at', { ascending: false }).order('id').range(from, to), page)
  })
  .get('/:kind/:id', async (c) => {
    const name = table(c.req.param('kind'))
    const columns = name === 'enquiries' ? '*, industries(name)' : '*, services(title)'
    const enquiry = found(await c.get('db').from(name).select(columns).eq('id', uuid(c.req.param('id'))).maybeSingle())
    return c.json({ enquiry })
  })
  .post('/:kind/:id/status', async (c) => {
    const id = uuid(c.req.param('id'))
    const { status } = await parseBody(c.req, z.object({ status: z.enum(Object.keys(enquiryStatuses) as [keyof typeof enquiryStatuses]) }))
    found(await c.get('db').from(table(c.req.param('kind'))).update({ status }).eq('id', id).select('id').maybeSingle())
    await audit(c, 'enquiry.status', 'enquiry', id, { status })
    return c.json({ ok: true })
  })
  .delete('/:kind/:id', async (c) => {
    const id = uuid(c.req.param('id'))
    found(await c.get('db').from(table(c.req.param('kind'))).delete().eq('id', id).select('id').maybeSingle())
    await audit(c, 'enquiry.delete', 'enquiry', id)
    return c.json({ ok: true })
  })
