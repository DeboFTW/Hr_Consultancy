import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { CONSENT_VERSION } from '../../shared/forms'
import { admin, anon, call, HUMAN, ok } from './helpers'

const tag = `zq${crypto.randomUUID().slice(0, 8)}`
const email = `apply-${tag}@test.local`
const ids: Record<string, string> = {}

beforeAll(async () => {
  const db = admin()
  ids.company = (await ok(db.from('companies').insert({ name: `Hidden ${tag} Ltd` }).select('id').single())).id
  const add = async (name: string, values: object = {}) => {
    const row = { title: `${tag} ${name}`, location: 'Nagpur', employment_type: 'full_time', company_id: ids.company, status: 'published', ...values }
    ids[name] = (await ok(db.from('jobs').insert(row).select('id').single())).id
  }
  await add('open', { experience_min: 3, experience_max: 5, salary_min: 600000, salary_max: 800000, skills: ['Welding'] })
  await add('senior', { experience_min: 12, employment_type: 'contract', confidential: true, salary_min: 2000000 })
  await add('draft', { status: 'draft' })
  await add('closed', { status: 'closed' })
  await add('expired', { deadline: '2020-01-01' })
})

afterAll(async () => {
  const db = admin()
  const rows = await ok(db.from('resumes').select('storage_path, candidates!inner(email_normalised)').eq('candidates.email_normalised', email))
  if (rows.length) await db.storage.from('resumes').remove(rows.map((r) => r.storage_path))
  const jobs = [ids.open, ids.senior, ids.draft, ids.closed, ids.expired]
  await db.from('job_applications').delete().in('job_id', jobs)
  await db.from('candidates').delete().eq('email_normalised', email)
  await db.from('jobs').delete().in('id', jobs)
  await db.from('companies').delete().eq('id', ids.company)
})

const search = async (params: Record<string, string>) => {
  const res = await call(`/public/jobs?${new URLSearchParams({ q: tag, ...params })}`)
  expect(res.status).toBe(200)
  return (await res.json()) as { jobs: { id: string; company?: string }[]; total: number }
}
const found = async (params: Record<string, string> = {}) => (await search(params)).jobs.map((j) => j.id).sort()
const sorted = (...names: string[]) => names.map((n) => ids[n]).sort()

describe('job search', () => {
  it('returns only published jobs that have not passed their deadline', async () => {
    expect(await found()).toEqual(sorted('open', 'senior'))
    for (const name of ['draft', 'closed', 'expired']) expect((await call(`/public/jobs/${ids[name]}`)).status).toBe(404)
    expect((await call('/public/jobs/not-a-uuid')).status).toBe(404)
  })

  it('filters by keyword, location, type, experience and salary', async () => {
    expect(await found({ q: `${tag} welding` })).toEqual(sorted('open'))
    expect(await found({ location: 'nagp' })).toEqual(sorted('open', 'senior'))
    expect(await found({ location: 'Mumbai' })).toEqual([])
    expect(await found({ type: 'contract' })).toEqual(sorted('senior'))
    expect(await found({ experience: '3-5' })).toEqual(sorted('open'))
    expect(await found({ experience: '11+' })).toEqual(sorted('senior'))
    expect(await found({ salary: '6' })).toEqual(sorted('open', 'senior'))
    expect(await found({ salary: '10' })).toEqual(sorted('senior'))
    expect(await found({ industry: 'cement' })).toEqual([])
  })

  it('treats wildcards literally and ignores nonsense filters', async () => {
    expect(await found({ q: `${tag} %` })).toEqual([])
    expect(await found({ q: `${tag} _` })).toEqual([])
    expect(await found({ type: 'x', experience: 'y', salary: 'z', page: '-3' })).toEqual(sorted('open', 'senior'))
    expect(await search({ page: '50' })).toMatchObject({ jobs: [] })
  })

  it('never reveals a confidential company, by name or by search', async () => {
    const job = (await (await call(`/public/jobs/${ids.senior}`)).json()) as Record<string, unknown>
    expect(job.company).toBe('Confidential')
    expect(JSON.stringify(job)).not.toContain('Hidden')
    expect(await found({ q: `Hidden ${tag}` })).toEqual([])
  })
})

const form = {
  fullName: 'An Applicant', email, mobile: '9876543210', location: 'Pune', experienceYears: '4',
  currentCompany: '', note: '', consent: true, consentVersion: CONSENT_VERSION,
}

async function upload() {
  const content = '%PDF-1.7 cv'
  const res = await call('/uploads/resume', {
    method: 'POST', body: { fileName: 'cv.pdf', size: content.length, type: 'application/pdf', turnstileToken: HUMAN },
  })
  const { uploadId, uploadUrl } = (await res.json()) as { uploadId: string; uploadUrl: string }
  await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': 'application/pdf' }, body: content })
  return uploadId
}
const apply = async (jobId: string, values: object = {}) =>
  call('/forms/application', { method: 'POST', body: { ...form, jobId, uploadId: await upload(), ...values } })
const applications = () => ok(admin().from('job_applications').select('*, application_history(to_status), candidates(source, consent_records(id))').eq('email_normalised', email))

describe('applications', () => {
  it('stores the application with resume, history and consent', async () => {
    const res = await apply(ids.open)
    expect(res.status).toBe(201)
    expect(((await res.json()) as { reference: string }).reference).toMatch(/^APP-/)
    const rows = await applications()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ job_id: ids.open, status: 'received', application_history: [{ to_status: 'received' }] })
    expect(rows[0].resume_id).not.toBeNull()
    const candidate = rows[0].candidates as any
    expect(candidate.source).toBe('application')
    expect(candidate.consent_records).toHaveLength(1)
  })

  it('allows one application per email per job, in any letter case, and leaves nothing behind', async () => {
    const res = await apply(ids.open, { email: ` ${email.toUpperCase()} ` })
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ error: 'An application with this email has already been received for this job.' })
    expect(await ok(admin().from('candidates').select('id').eq('email_normalised', email))).toHaveLength(1)
    expect((await apply(ids.senior)).status).toBe(201)
  })

  it('refuses closed, draft and expired jobs, and missing consent', async () => {
    for (const name of ['closed', 'draft', 'expired']) expect((await apply(ids[name])).status).toBe(404)
    expect((await apply(ids.open, { consent: false })).status).toBe(400)
    expect(await applications()).toHaveLength(2)
  })

  it('cannot be written by calling the database directly', async () => {
    expect((await anon().rpc('submit_application', { payload: {} })).error?.code).toBe('42501')
  })
})
