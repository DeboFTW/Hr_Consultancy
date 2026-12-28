import { Hono } from 'hono'
import { z } from 'zod'
import { can, jobStatuses } from '../../../../shared/admin'
import { employmentTypes } from '../../../../shared/jobs'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { contains, words } from '../../utils/search'
import { adminClient } from '../../utils/supabase'
import { audit, found, list, pageRange, uuid, type Ctx } from './common'

const text = (max: number) => z.string().trim().max(max)
const salary = z.number().int().min(0).max(1_000_000_000).nullable()

const jobSchema = z
  .object({
    title: text(150).min(1, 'Enter a job title.'),
    location: text(120).min(1, 'Enter a location.'),
    industry_id: z.uuid().nullable(),
    employment_type: z.enum(Object.keys(employmentTypes) as [keyof typeof employmentTypes]),
    experience_min: z.number().min(0).max(60),
    experience_max: z.number().min(0).max(60).nullable(),
    salary_min: salary,
    salary_max: salary,
    description: text(8000),
    responsibilities: text(8000),
    requirements: text(8000),
    skills: z.array(text(50).min(1)).max(30),
    deadline: z.iso.date().nullable(),
    // Admins only; ignored for recruiters.
    company: text(150).default(''),
    confidential: z.boolean(),
    recruiters: z.array(z.uuid()).max(50).default([]),
  })
  .refine((j) => j.experience_max === null || j.experience_max >= j.experience_min, 'Maximum experience is below the minimum.')
  .refine((j) => j.salary_min === null || j.salary_max === null || j.salary_max >= j.salary_min, 'Maximum salary is below the minimum.')

/** Creates or updates a job. Company and assigned recruiters are admin decisions. */
async function save(c: Ctx, id: string | null) {
  const { company, confidential, recruiters, ...fields } = await parseBody(c.req, jobSchema)
  const db = c.get('db')
  const isAdmin = can(c.get('staff').roles, 'jobs.manage')
  let adminFields = {}
  if (isAdmin) {
    let company_id: string | null = null
    if (company) {
      const existing = unwrap(await db.from('companies').select('id').eq('name', company).limit(1))[0]
      company_id = existing?.id ?? unwrap(await db.from('companies').insert({ name: company }).select('id').single()).id
    }
    adminFields = { company_id, confidential }
  }
  const row = { ...fields, ...adminFields }
  const saved = id
    ? found(await db.from('jobs').update(row).eq('id', id).select('id').maybeSingle())
    : found(await db.from('jobs').insert(row).select('id').single())
  if (isAdmin) {
    unwrap(await db.from('job_assignments').delete().eq('job_id', saved.id).select('id'))
    if (recruiters.length) {
      unwrap(await db.from('job_assignments').insert(recruiters.map((user_id) => ({ job_id: saved.id, user_id }))).select('id'))
    }
  }
  await audit(c, id ? 'job.edit' : 'job.create', 'job', saved.id)
  return saved.id as string
}

// Row Level Security limits recruiters to the jobs assigned to them.
export const jobAdminRoutes = new Hono<AuthEnv>()
  .use(requirePermission('jobs.assigned'))
  .get('/', async (c) => {
    const { page, from, to } = pageRange(c)
    const { q = '', status } = c.req.query()
    let query = c.get('db')
      .from('jobs')
      .select('id, title, location, status, deadline, created_at, confidential, companies(name), job_applications(count)', { count: 'exact' })
    for (const word of words(q.slice(0, 100))) query = query.ilike('title', contains(word))
    if (status && status in jobStatuses) query = query.eq('status', status)
    return list(c, await query.order('created_at', { ascending: false }).order('id').range(from, to), page)
  })
  .get('/options', async (c) => {
    const db = c.get('db')
    const industries = unwrap(await db.from('industries').select('id, name').order('sort'))
    if (!can(c.get('staff').roles, 'jobs.manage')) return c.json({ industries, companies: [], recruiters: [] })
    const companies = unwrap(await db.from('companies').select('name').order('name').limit(500)).map((r) => r.name)
    const people = unwrap(
      await adminClient(c.env).from('profiles').select('id, full_name, user_roles!inner(roles!inner(key))').eq('active', true).eq('user_roles.roles.key', 'recruiter').order('full_name'),
    )
    return c.json({ industries, companies, recruiters: people.map((p) => ({ id: p.id, name: p.full_name })) })
  })
  .get('/:id', async (c) => {
    const job = found(
      await c.get('db').from('jobs').select('*, companies(name), job_assignments(user_id)').eq('id', uuid(c.req.param('id'))).maybeSingle(),
    ) as any
    return c.json({ job })
  })
  .post('/', requirePermission('jobs.manage'), async (c) => c.json({ id: await save(c, null) }, 201))
  .put('/:id', async (c) => c.json({ id: await save(c, uuid(c.req.param('id'))) }))
  .post('/:id/status', async (c) => {
    const id = uuid(c.req.param('id'))
    const { status } = await parseBody(c.req, z.object({ status: z.enum(Object.keys(jobStatuses) as [keyof typeof jobStatuses]) }))
    // Publishing, closing and archiving are for admins; recruiters only edit.
    if (!can(c.get('staff').roles, 'jobs.manage')) throw new ApiError(403, 'Your role does not allow this.')
    if (status === 'published') {
      const job = found(await c.get('db').from('jobs').select('description').eq('id', id).maybeSingle())
      if (!job.description.trim()) throw new ApiError(400, 'Add a description before publishing.')
    }
    found(await c.get('db').from('jobs').update({ status }).eq('id', id).select('id').maybeSingle())
    await audit(c, `job.${status}`, 'job', id)
    return c.json({ ok: true })
  })
