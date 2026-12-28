import { Hono } from 'hono'
import { z } from 'zod'
import { applicationStatuses, interviewModes, timeZones } from '../../../../shared/admin'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { parseBody, unwrap } from '../../utils/errors'
import { contains, words } from '../../utils/search'
import { adminClient } from '../../utils/supabase'
import { mailCandidate } from '../email/send'
import * as email from '../email/templates'
import { note } from './candidates'
import { audit, found, list, pageRange, uuid, type Ctx } from './common'

const interview = z.object({
  date: z.iso.date('Choose a date.'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time.'),
  time_zone: z.enum(timeZones, 'Choose a time zone.'),
  mode: z.enum(Object.keys(interviewModes) as [keyof typeof interviewModes]),
  location: z.string().trim().max(300),
  interviewer: z.string().trim().min(1, 'Enter the interviewer.').max(120),
})

/** Adds job titles. Recruiters handle applications for any job, so this reads past the job rules. */
async function titles<T extends { job_id: string }>(c: Ctx, rows: T[]) {
  const ids = [...new Set(rows.map((r) => r.job_id))]
  const jobs = ids.length ? unwrap(await adminClient(c.env).from('jobs').select('id, title').in('id', ids)) : []
  return rows.map((r) => ({ ...r, title: jobs.find((j) => j.id === r.job_id)?.title ?? '' }))
}

/** Who to write to about an application, and for which job. */
async function recipient(c: Ctx, id: string) {
  const row = found(await adminClient(c.env).from('job_applications').select('job_id, candidates(email)').eq('id', id).maybeSingle()) as any
  return { to: row.candidates.email as string, job: (await titles(c, [row]))[0].title as string }
}

export const applicationRoutes = new Hono<AuthEnv>()
  .use(requirePermission('candidates.manage'))
  .get('/', async (c) => {
    const { page, from, to } = pageRange(c)
    const { q = '', status, job } = c.req.query()
    let query = c.get('db')
      .from('job_applications')
      .select('id, reference, status, created_at, job_id, candidates!inner(full_name, email)', { count: 'exact' })
    for (const word of words(q.slice(0, 100))) query = query.ilike('candidates.search_text', contains(word))
    if (status && status in applicationStatuses) query = query.eq('status', status)
    if (z.uuid().safeParse(job).success) query = query.eq('job_id', job!)
    const result = await query.order('created_at', { ascending: false }).order('id').range(from, to)
    return list(c, { ...result, data: result.data && (await titles(c, result.data)) }, page)
  })
  .get('/:id', async (c) => {
    const row = found(
      await c.get('db')
        .from('job_applications')
        .select(`*, candidates(id, full_name, email, mobile, location, experience_years, current_company),
          resumes(id, original_name),
          application_history(from_status, to_status, created_at, profiles(full_name)),
          interviews(id, starts_at, time_zone, mode, location, interviewer),
          recruiter_notes(id, body, created_at, profiles(full_name))`)
        .eq('id', uuid(c.req.param('id')))
        .order('created_at', { referencedTable: 'application_history', ascending: false })
        .order('created_at', { referencedTable: 'recruiter_notes', ascending: false })
        .order('starts_at', { referencedTable: 'interviews' })
        .maybeSingle(),
    ) as any
    return c.json({ application: (await titles(c, [row]))[0] })
  })
  .post('/:id/status', async (c) => {
    const id = uuid(c.req.param('id'))
    const { status } = await parseBody(c.req, z.object({ status: z.enum(Object.keys(applicationStatuses) as [keyof typeof applicationStatuses]) }))
    const before = found(await c.get('db').from('job_applications').select('status').eq('id', id).maybeSingle())
    // The database writes the history row, naming the person from their session.
    found(await c.get('db').from('job_applications').update({ status }).eq('id', id).select('id').maybeSingle())
    await audit(c, 'application.status', 'application', id, { status })
    if (before.status !== status) {
      await mailCandidate(c, async (company) => {
        const { to, job } = await recipient(c, id)
        return { to, message: email.statusUpdated(company, job, applicationStatuses[status]) }
      })
    }
    return c.json({ ok: true })
  })
  .post('/:id/notes', async (c) => {
    const id = uuid(c.req.param('id'))
    const { body } = await parseBody(c.req, note)
    const db = c.get('db')
    const application = found(await db.from('job_applications').select('candidate_id').eq('id', id).maybeSingle())
    unwrap(await db.from('recruiter_notes').insert({ candidate_id: application.candidate_id, application_id: id, author_id: c.get('staff').id, body }).select('id'))
    return c.json({ ok: true }, 201)
  })
  .post('/:id/interviews', async (c) => {
    const id = uuid(c.req.param('id'))
    const { date, time, ...fields } = await parseBody(c.req, interview)
    const db = c.get('db')
    const application = found(await db.from('job_applications').select('status').eq('id', id).maybeSingle())
    // Postgres reads the wall-clock time in the named zone, including daylight saving.
    const starts_at = `${date} ${time}:00 ${fields.time_zone}`
    unwrap(await db.from('interviews').insert({ ...fields, starts_at, application_id: id, created_by: c.get('staff').id }).select('id'))
    if (['received', 'under_review', 'shortlisted'].includes(application.status)) {
      unwrap(await db.from('job_applications').update({ status: 'interview_scheduled' }).eq('id', id).select('id'))
    }
    await audit(c, 'interview.schedule', 'application', id)
    await mailCandidate(c, async (company) => {
      const { to, job } = await recipient(c, id)
      return { to, message: email.interviewScheduled(company, job, { date, time, ...fields, mode: interviewModes[fields.mode] }) }
    })
    return c.json({ ok: true }, 201)
  })
  .delete('/:id/interviews/:interviewId', async (c) => {
    const id = uuid(c.req.param('id'))
    found(await c.get('db').from('interviews').delete().eq('id', uuid(c.req.param('interviewId'))).eq('application_id', id).select('id').maybeSingle())
    await audit(c, 'interview.cancel', 'application', id)
    return c.json({ ok: true })
  })
