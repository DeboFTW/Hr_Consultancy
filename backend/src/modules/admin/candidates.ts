import { Hono } from 'hono'
import { z } from 'zod'
import { splitSkills } from '../../../../shared/forms'
import { experienceBands } from '../../../../shared/jobs'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { contains, words } from '../../utils/search'
import { adminClient } from '../../utils/supabase'
import { removeResumes } from '../resumes/service'
import { audit, found, list, pageRange, uuid } from './common'

const text = (max: number) => z.string().trim().max(max)
const required = (label: string, max = 120) => text(max).min(1, `Enter ${label}.`)
const optional = (max = 120) => text(max).transform((v) => v || null)

const candidateUpdate = z.object({
  full_name: required('the name'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  mobile: required('the mobile number', 30),
  location: text(120),
  current_company: optional(),
  designation: optional(),
  experience_years: z.number().min(0).max(60).nullable(),
  salary_inr: z.number().int().min(0).max(1_000_000_000).nullable(),
  industry_id: z.uuid().nullable(),
  portfolio_url: text(300).refine((v) => v === '' || /^https?:\/\//i.test(v), 'Links must start with https://').transform((v) => v || null),
  skills: text(1000),
})

export const note = z.object({ body: required('a note', 4000) })

export const candidateRoutes = new Hono<AuthEnv>()
  .use(requirePermission('candidates.manage'))
  .get('/', async (c) => {
    const { page, from, to } = pageRange(c)
    const q = c.req.query()
    const skill = (q.skill ?? '').trim().slice(0, 50)
    // The second, inner join filters by skill while "skills" still lists them all.
    const columns = 'id, full_name, email, location, experience_years, created_at, archived_at, retention_review_at, deletion_requested_at, candidate_skills(skill), industries(name)'
    let query = c.get('db')
      .from('candidates')
      .select(skill ? `${columns}, match:candidate_skills!inner(skill)` : columns, { count: 'exact' })
      .is('merged_into', null)

    if (q.view === 'archived') query = query.not('archived_at', 'is', null)
    else if (q.view === 'retention') query = query.not('retention_review_at', 'is', null)
    else if (q.view === 'deletion') query = query.not('deletion_requested_at', 'is', null)
    else query = query.is('archived_at', null)

    for (const word of words((q.q ?? '').slice(0, 100))) query = query.ilike('search_text', contains(word))
    if (skill) query = query.ilike('match.skill', contains(skill))
    if (q.location) query = query.ilike('location', contains(q.location.slice(0, 80)))
    if (z.uuid().safeParse(q.industry).success) query = query.eq('industry_id', q.industry)
    const band = experienceBands[q.experience as keyof typeof experienceBands]
    if (band) query = query.gte('experience_years', band.min).lt('experience_years', band.max + 1)

    return list(c, await query.order('created_at', { ascending: false }).order('id').range(from, to), page)
  })
  .get('/:id', async (c) => {
    const id = uuid(c.req.param('id'))
    const db = c.get('db')
    const candidate = found(
      await db
        .from('candidates')
        .select(`*, industries(name), candidate_skills(skill), candidate_education(qualification, institute),
          resumes(id, original_name, created_at, verified_at),
          consent_records(consent_version, consent_text, consented_at),
          job_applications(id, reference, status, created_at, job_id),
          recruiter_notes(id, body, created_at, application_id, profiles(full_name))`)
        .eq('id', id)
        .order('created_at', { referencedTable: 'recruiter_notes', ascending: false })
        .maybeSingle(),
    ) as any
    // Recruiters see applications for any job, so titles are read past the job rules.
    const jobIds = candidate.job_applications.map((a: any) => a.job_id)
    const jobs = jobIds.length ? unwrap(await adminClient(c.env).from('jobs').select('id, title').in('id', jobIds)) : []
    for (const application of candidate.job_applications) application.title = jobs.find((j) => j.id === application.job_id)?.title

    const same = (column: string, value: string) =>
      db.from('candidates').select('id, full_name, email, mobile, created_at').eq(column, value).neq('id', id).is('merged_into', null).limit(10)
    const matches = [...unwrap(await same('email_normalised', candidate.email_normalised)), ...unwrap(await same('mobile', candidate.mobile))]
    const duplicates = [...new Map(matches.map((m) => [m.id, m])).values()]
    return c.json({ candidate, duplicates })
  })
  .put('/:id', async (c) => {
    const id = uuid(c.req.param('id'))
    const { skills, ...fields } = await parseBody(c.req, candidateUpdate)
    const db = c.get('db')
    found(await db.from('candidates').update(fields).eq('id', id).select('id').maybeSingle())
    unwrap(await db.from('candidate_skills').delete().eq('candidate_id', id).select('id'))
    const rows = splitSkills(skills).map((skill) => ({ candidate_id: id, skill: skill.slice(0, 50) }))
    if (rows.length) unwrap(await db.from('candidate_skills').insert(rows).select('id'))
    await audit(c, 'candidate.edit', 'candidate', id)
    return c.json({ ok: true })
  })
  .post('/:id/notes', async (c) => {
    const id = uuid(c.req.param('id'))
    const { body } = await parseBody(c.req, note)
    found(await c.get('db').from('candidates').select('id').eq('id', id).maybeSingle())
    unwrap(await c.get('db').from('recruiter_notes').insert({ candidate_id: id, author_id: c.get('staff').id, body }).select('id'))
    return c.json({ ok: true }, 201)
  })
  .post('/:id/action', async (c) => {
    const id = uuid(c.req.param('id'))
    const { action } = await parseBody(c.req, z.object({ action: z.enum(['archive', 'restore', 'request_deletion', 'cancel_deletion', 'keep']) }))
    const now = new Date().toISOString()
    const changes = {
      archive: { archived_at: now },
      restore: { archived_at: null },
      request_deletion: { deletion_requested_at: now },
      cancel_deletion: { deletion_requested_at: null },
      keep: { retention_review_at: null, retention_kept_at: now },
    }[action]
    found(await c.get('db').from('candidates').update(changes).eq('id', id).is('merged_into', null).select('id').maybeSingle())
    await audit(c, `candidate.${action}`, 'candidate', id)
    return c.json({ ok: true })
  })
  .post('/:id/merge', async (c) => {
    const id = uuid(c.req.param('id'))
    const { sourceId } = await parseBody(c.req, z.object({ sourceId: z.uuid() }))
    const { error } = await adminClient(c.env).rpc('merge_candidates', { source_id: sourceId, target_id: id })
    if (error?.message === 'merge_invalid') throw new ApiError(409, 'These records cannot be merged.')
    if (error) throw error
    await audit(c, 'candidate.merge', 'candidate', id, { merged: sourceId })
    return c.json({ ok: true })
  })
  // Removes the person's records and stored files together, including merged duplicates.
  .delete('/:id', requirePermission('candidates.delete'), async (c) => {
    const id = uuid(c.req.param('id'))
    const db = c.get('db')
    found(await db.from('candidates').select('id').eq('id', id).maybeSingle())
    const merged = unwrap(await db.from('candidates').select('id').eq('merged_into', id))
    const ids = [id, ...merged.map((m) => m.id)]
    const admin = adminClient(c.env)
    await removeResumes(admin, unwrap(await admin.from('resumes').select('id, storage_path').in('candidate_id', ids)))
    unwrap(await db.from('candidates').delete().in('id', ids).select('id'))
    await audit(c, 'candidate.delete', 'candidate', id, { records: ids.length })
    return c.json({ ok: true })
  })
