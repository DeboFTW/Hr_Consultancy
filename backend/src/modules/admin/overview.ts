import { Hono } from 'hono'
import { applicationStatuses, can } from '../../../../shared/admin'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { unwrap } from '../../utils/errors'
import { list, pageRange } from './common'

export const overviewRoutes = new Hono<AuthEnv>().get('/', async (c) => {
  const db = c.get('db')
  const roles = c.get('staff').roles
  const today = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10) // the date in India

  const count = async (query: PromiseLike<{ count: number | null; error: unknown }>) => {
    const { count: n, error } = await query
    if (error) throw error
    return n ?? 0
  }
  const head = (table: string) => db.from(table).select('id', { count: 'exact', head: true })

  const [candidates, jobs, openJobs, byStatus, recentApplications] = await Promise.all([
    count(head('candidates').is('archived_at', null).is('merged_into', null)),
    count(head('jobs')),
    count(head('jobs').eq('status', 'published').or(`deadline.is.null,deadline.gte.${today}`)),
    Promise.all(Object.keys(applicationStatuses).map(async (s) => [s, await count(head('job_applications').eq('status', s))] as const)),
    db.from('job_applications').select('id, reference, status, created_at, candidates(full_name)').order('created_at', { ascending: false }).limit(5),
  ])
  const statuses = Object.fromEntries(byStatus)

  // Recruiters do not see enquiries at all.
  const enquiries = can(roles, 'enquiries.manage')
    ? {
        total: await count(db.from('staff_enquiries').select('id', { count: 'exact', head: true })),
        new: await count(db.from('staff_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new')),
        recent: unwrap(await db.from('staff_enquiries').select('id, kind, reference, name, status, created_at').order('created_at', { ascending: false }).limit(5)),
      }
    : null

  return c.json({
    candidates,
    jobs: { total: jobs, open: openJobs },
    applications: {
      total: Object.values(statuses).reduce((a, b) => a + b, 0),
      pending: statuses.received + statuses.under_review,
      byStatus: statuses,
      recent: unwrap(recentApplications),
    },
    enquiries,
  })
})

export const auditRoutes = new Hono<AuthEnv>().get('/', requirePermission('users.manage'), async (c) => {
  const { page, from, to } = pageRange(c)
  const result = await c.get('db')
    .from('audit_log')
    .select('id, action, entity, entity_id, meta, created_at, profiles(full_name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)
  return list(c, result, page)
})
