import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { admin, call, cookiesFrom, createStaff, login, ok, PASSWORD, removeStaff } from './helpers'

const tag = `ad${crypto.randomUUID().slice(0, 8)}`
const staff: Record<string, { id: string; email: string; cookie: string }> = {}
const made = { candidates: [] as string[], jobs: [] as string[], enquiries: [] as string[] }

async function api(who: string, method: string, path: string, body?: unknown) {
  const res = await call(`/admin${path}`, { method, body, cookie: staff[who]?.cookie })
  return { status: res.status, body: (await res.json()) as any }
}

async function candidate(name: string, values: object = {}) {
  const row = await ok(admin().from('candidates').insert({ full_name: `${tag} ${name}`, email: `${tag}-${name}@test.local`, mobile: `${tag}-${name}`, location: 'Pune', experience_years: 4, ...values }).select('id').single())
  made.candidates.push(row.id)
  return row.id as string
}

async function resume(candidateId: string) {
  const path = `${crypto.randomUUID()}.pdf`
  await admin().storage.from('resumes').upload(path, new Blob(['%PDF-1.7 x'], { type: 'application/pdf' }))
  await ok(admin().from('resumes').insert({ candidate_id: candidateId, storage_path: path, original_name: 'cv.pdf', mime_type: 'application/pdf', size_bytes: 10, verified_at: new Date().toISOString() }).select('id'))
  return path
}
const stored = async (path: string) => !(await admin().storage.from('resumes').info(path)).error

const job = {
  title: `${tag} Welder`, location: 'Pune', industry_id: null, employment_type: 'full_time', experience_min: 2, experience_max: 4,
  salary_min: null, salary_max: null, description: 'Weld.', responsibilities: '', requirements: '', skills: ['MIG'], deadline: null,
  company: `${tag} Ltd`, confidential: false, recruiters: [] as string[],
}

beforeAll(async () => {
  for (const role of ['super_admin', 'hr_admin', 'recruiter'] as const) {
    const person = await createStaff(role)
    staff[role] = { ...person, cookie: cookiesFrom(await login(person.email)) }
  }
}, 60_000)

afterAll(async () => {
  const db = admin()
  const files = await ok(db.from('resumes').select('storage_path').in('candidate_id', made.candidates))
  if (files.length) await db.storage.from('resumes').remove(files.map((f) => f.storage_path))
  await db.from('job_applications').delete().in('job_id', made.jobs)
  await db.from('candidates').delete().in('id', made.candidates)
  await db.from('jobs').delete().in('id', made.jobs)
  await db.from('companies').delete().eq('name', `${tag} Ltd`)
  await db.from('enquiries').delete().in('id', made.enquiries)
  await db.from('testimonials').delete().like('name', `${tag}%`)
  await db.from('audit_log').delete().in('actor_id', Object.values(staff).map((s) => s.id))
  const extra = await ok(db.from('profiles').select('id').like('full_name', `${tag}%`))
  for (const p of extra) await db.auth.admin.deleteUser(p.id)
  await removeStaff()
})

describe('who may do what', () => {
  const rules: [string, string, number, number, number][] = [
    // method, path, super admin, HR admin, recruiter
    ['GET', '/overview', 200, 200, 200],
    ['GET', '/candidates', 200, 200, 200],
    ['GET', '/applications', 200, 200, 200],
    ['GET', '/jobs', 200, 200, 200],
    ['GET', '/enquiries', 200, 200, 403],
    ['GET', '/content/slides', 200, 200, 403],
    ['GET', '/settings', 200, 200, 403],
    ['GET', '/users', 200, 403, 403],
    ['GET', '/audit', 200, 403, 403],
  ]
  it.each(rules)('%s %s', async (method, path, ...expected) => {
    const got = await Promise.all(['super_admin', 'hr_admin', 'recruiter'].map(async (r) => (await api(r, method, path)).status))
    expect(got).toEqual(expected)
  })

  it('needs a session, and same-site changes', async () => {
    expect((await call('/admin/overview')).status).toBe(401)
    const res = await call('/admin/jobs', { method: 'POST', body: job, cookie: staff.super_admin.cookie, origin: 'https://evil.example' })
    expect(res.status).toBe(403)
  })
})

describe('jobs', () => {
  it('is created, assigned, published and closed by an admin; a recruiter only edits assigned ones', async () => {
    expect((await api('recruiter', 'POST', '/jobs', job)).status).toBe(403)
    const created = await api('hr_admin', 'POST', '/jobs', { ...job, recruiters: [staff.recruiter.id] })
    expect(created.status).toBe(201)
    const id = created.body.id as string
    made.jobs.push(id)
    const other = (await api('hr_admin', 'POST', '/jobs', { ...job, title: `${tag} Other` })).body.id as string
    made.jobs.push(other)

    expect((await call(`/public/jobs/${id}`)).status).toBe(404) // still a draft
    expect((await api('hr_admin', 'POST', `/jobs/${id}/status`, { status: 'published' })).status).toBe(200)
    expect((await call(`/public/jobs/${id}`)).status).toBe(200)

    const mine = await api('recruiter', 'GET', `/jobs?q=${tag}`)
    expect(mine.body.items.map((j: any) => j.id)).toEqual([id])
    expect((await api('recruiter', 'GET', `/jobs/${other}`)).status).toBe(404)
    expect((await api('recruiter', 'PUT', `/jobs/${other}`, job)).status).toBe(404)
    expect((await api('recruiter', 'PUT', `/jobs/${id}`, { ...job, title: `${tag} Welder II`, company: 'Changed', confidential: true })).status).toBe(200)
    expect((await api('recruiter', 'POST', `/jobs/${id}/status`, { status: 'closed' })).status).toBe(403)
    const row = await ok(admin().from('jobs').select('title, confidential, companies(name), job_assignments(user_id)').eq('id', id).single())
    // The recruiter's edit kept the company, its visibility and the assignment.
    expect(row).toMatchObject({ title: `${tag} Welder II`, confidential: false, companies: { name: `${tag} Ltd` }, job_assignments: [{ user_id: staff.recruiter.id }] })

    expect((await api('hr_admin', 'POST', `/jobs/${id}/status`, { status: 'closed' })).status).toBe(200)
    expect((await call(`/public/jobs/${id}`)).status).toBe(404)
  })

  it('will not publish a job without a description', async () => {
    const id = (await api('super_admin', 'POST', '/jobs', { ...job, description: '' })).body.id as string
    made.jobs.push(id)
    expect((await api('super_admin', 'POST', `/jobs/${id}/status`, { status: 'published' })).status).toBe(400)
    expect((await api('super_admin', 'PUT', `/jobs/${id}`, { ...job, experience_max: 1 })).status).toBe(400)
  })
})

describe('applications', () => {
  it('changes status with history, takes notes and schedules interviews', async () => {
    const jobId = (await api('super_admin', 'POST', '/jobs', job)).body.id as string
    made.jobs.push(jobId)
    const who = await candidate('applicant')
    const id = (await ok(admin().from('job_applications').insert({ job_id: jobId, candidate_id: who, email_normalised: `${tag}@test.local` }).select('id').single())).id

    // A recruiter not assigned to the job still handles its applications, and sees the title.
    expect((await api('recruiter', 'GET', `/applications?job=${jobId}`)).body.items).toMatchObject([{ id, title: job.title }])
    expect((await api('recruiter', 'POST', `/applications/${id}/status`, { status: 'under_review' })).status).toBe(200)
    expect((await api('recruiter', 'POST', `/applications/${id}/notes`, { body: 'Called' })).status).toBe(201)
    const slot = { date: '2027-03-01', time: '10:30', time_zone: 'Asia/Kolkata', mode: 'video', location: 'https://meet.example', interviewer: 'A Manager' }
    expect((await api('recruiter', 'POST', `/applications/${id}/interviews`, slot)).status).toBe(201)

    const { application } = (await api('recruiter', 'GET', `/applications/${id}`)).body
    expect(application.status).toBe('interview_scheduled')
    expect(new Date(application.interviews[0].starts_at).toISOString()).toBe('2027-03-01T05:00:00.000Z')
    expect(application.application_history.map((h: any) => h.to_status)).toEqual(['interview_scheduled', 'under_review', 'received'])
    expect(application.application_history[0].profiles.full_name).toBe('Test recruiter')
    expect(application.recruiter_notes).toMatchObject([{ body: 'Called', profiles: { full_name: 'Test recruiter' } }])
    expect((await api('recruiter', 'DELETE', `/applications/${id}/interviews/${application.interviews[0].id}`)).status).toBe(200)
  })
})

describe('candidates', () => {
  it('searches, filters and edits', async () => {
    const id = await candidate('searchme', { location: 'Nagpur' })
    await ok(admin().from('candidate_skills').insert([{ candidate_id: id, skill: 'Welding' }, { candidate_id: id, skill: 'Safety' }]).select('id'))
    const find = async (query: string) => (await api('recruiter', 'GET', `/candidates?q=${tag}+searchme&${query}`)).body.items
    expect(await find('skill=weld&location=nag&experience=3-5')).toMatchObject([{ id, candidate_skills: expect.arrayContaining([{ skill: 'Safety' }]) }])
    expect(await find('skill=cooking')).toEqual([])
    expect(await find('experience=11%2B')).toEqual([])
    const edit = { full_name: `${tag} searchme`, email: `${tag}-searchme@test.local`, mobile: '999', location: 'Surat', current_company: '', designation: '', experience_years: 6, salary_inr: null, industry_id: null, portfolio_url: '', skills: 'Rigging' }
    expect((await api('recruiter', 'PUT', `/candidates/${id}`, edit)).status).toBe(200)
    const { candidate: after } = (await api('recruiter', 'GET', `/candidates/${id}`)).body
    expect(after).toMatchObject({ location: 'Surat', candidate_skills: [{ skill: 'Rigging' }] })
    expect((await api('recruiter', 'PUT', `/candidates/${id}`, { ...edit, portfolio_url: 'javascript:alert(1)' })).status).toBe(400)
  })

  it('archives, restores and handles retention', async () => {
    const id = await candidate('old', { created_at: '2020-01-01' })
    await ok(admin().rpc('flag_retention'))
    const inView = async (view: string) => (await api('hr_admin', 'GET', `/candidates?q=${tag}+old&view=${view}`)).body.total
    expect(await inView('retention')).toBe(1)
    await api('hr_admin', 'POST', `/candidates/${id}/action`, { action: 'keep' })
    await ok(admin().rpc('flag_retention'))
    expect(await inView('retention')).toBe(0)
    await api('hr_admin', 'POST', `/candidates/${id}/action`, { action: 'archive' })
    expect([await inView('active'), await inView('archived')]).toEqual([0, 1])
  })

  it('merges a duplicate, then deletes records and files together', async () => {
    const keep = await candidate('keep', { email: `${tag}-dup@test.local` })
    const extra = await candidate('extra', { email: `${tag}-dup@test.local` })
    const files = [await resume(keep), await resume(extra)]
    await ok(admin().from('candidate_skills').insert([{ candidate_id: keep, skill: 'A' }, { candidate_id: extra, skill: 'A' }, { candidate_id: extra, skill: 'B' }]).select('id'))

    expect((await api('recruiter', 'GET', `/candidates/${keep}`)).body.duplicates).toMatchObject([{ id: extra }])
    expect((await api('recruiter', 'POST', `/candidates/${keep}/merge`, { sourceId: keep })).status).toBe(409)
    expect((await api('recruiter', 'POST', `/candidates/${keep}/merge`, { sourceId: extra })).status).toBe(200)
    const { candidate: merged, duplicates } = (await api('recruiter', 'GET', `/candidates/${keep}`)).body
    expect(merged.resumes).toHaveLength(2)
    expect(merged.candidate_skills.map((s: any) => s.skill).sort()).toEqual(['A', 'B'])
    expect(duplicates).toEqual([])

    expect((await api('recruiter', 'DELETE', `/candidates/${keep}`)).status).toBe(403)
    expect(await stored(files[0])).toBe(true)
    expect((await api('hr_admin', 'DELETE', `/candidates/${keep}`)).status).toBe(200)
    expect(await ok(admin().from('candidates').select('id').in('id', [keep, extra]))).toEqual([])
    expect(await ok(admin().from('resumes').select('id').in('storage_path', files))).toEqual([])
    for (const file of files) expect(await stored(file)).toBe(false)
    const log = await ok(admin().from('audit_log').select('action').eq('entity_id', keep))
    expect(log.map((l) => l.action)).toContain('candidate.delete')
  })

  it('downloads a resume through a logged, short-lived link', async () => {
    const who = await candidate('download')
    await resume(who)
    const { candidate: row } = (await api('recruiter', 'GET', `/candidates/${who}`)).body
    const res = await api('recruiter', 'GET', `/resumes/${row.resumes[0].id}/download`)
    expect((await fetch(res.body.url)).status).toBe(200)
  })
})

describe('enquiries and content', () => {
  it('lists, updates and deletes enquiries', async () => {
    const row = await ok(admin().from('enquiries').insert({ type: 'contact', name: `${tag} Asker`, email: 'a@test.local', phone: '1234567', message: 'Hi' }).select('id').single())
    made.enquiries.push(row.id)
    expect((await api('hr_admin', 'GET', `/enquiries?q=${tag}&kind=contact&status=new`)).body.total).toBe(1)
    expect((await api('hr_admin', 'POST', `/enquiries/contact/${row.id}/status`, { status: 'contacted' })).status).toBe(200)
    expect((await api('hr_admin', 'GET', `/enquiries/contact/${row.id}`)).body.enquiry.status).toBe('contacted')
    expect((await api('recruiter', 'DELETE', `/enquiries/contact/${row.id}`)).status).toBe(403)
    expect((await api('hr_admin', 'DELETE', `/enquiries/contact/${row.id}`)).status).toBe(200)
  })

  it('edits content that the public site then shows only when approved', async () => {
    const quote = { name: `${tag} Person`, designation: 'D', company: 'C', body: 'Good', approved: false, sort: 0 }
    const created = await api('hr_admin', 'POST', '/content/testimonials', quote)
    expect(created.status).toBe(201)
    const shown = async () => JSON.stringify(await (await call('/public/home')).json()).includes(`${tag} Person`)
    expect(await shown()).toBe(false)
    await api('hr_admin', 'PUT', `/content/testimonials/${created.body.id}`, { ...quote, approved: true })
    expect(await shown()).toBe(true)
    expect((await api('hr_admin', 'DELETE', `/content/testimonials/${created.body.id}`)).status).toBe(200)
    expect((await api('hr_admin', 'POST', '/content/industries', {})).status).toBe(405)
  })

  it('keeps site settings for the Super Admin and refuses unsafe links', async () => {
    const before = (await api('super_admin', 'GET', '/settings')).body.settings
    expect(Object.keys((await api('hr_admin', 'GET', '/settings')).body.settings).sort()).toEqual(['about', 'counters'])
    expect((await api('hr_admin', 'PUT', '/settings/company_name', { value: 'X' })).status).toBe(403)
    expect((await api('hr_admin', 'PUT', '/settings/counters', { value: before.counters })).status).toBe(200)
    expect((await api('super_admin', 'PUT', '/settings/social', { value: { facebook: 'javascript:alert(1)' } })).status).toBe(400)
    expect((await api('super_admin', 'PUT', '/settings/logo_url', { value: 'https://elsewhere.example/x.png' })).status).toBe(400)
    expect((await api('super_admin', 'PUT', '/settings/founded_year', { value: null })).status).toBe(200)
    expect(((await (await call('/public/home')).json()) as any).settings.foundedYear).toBeNull()
    expect((await api('super_admin', 'PUT', '/settings/founded_year', { value: before.founded_year })).status).toBe(200)
    expect((await api('super_admin', 'PUT', '/settings/candidate_emails_enabled', { value: true })).status).toBe(404)
  })

  it('uploads a logo image to public storage', async () => {
    const res = await api('hr_admin', 'POST', '/images', { type: 'image/png', size: 8 })
    expect(res.status).toBe(201)
    const put = await fetch(res.body.uploadUrl, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]) })
    expect(put.status).toBe(200)
    expect((await fetch(res.body.publicUrl)).status).toBe(200)
    expect((await api('hr_admin', 'POST', '/images', { type: 'image/svg+xml', size: 8 })).status).toBe(400)
    await admin().storage.from('site-images').remove([res.body.publicUrl.split('/').pop()])
  })
})

describe('users', () => {
  it('creates, changes and deactivates staff', async () => {
    const person = { full_name: `${tag} New`, email: `${tag}-new@test.local`, roles: ['recruiter'] }
    const created = await api('super_admin', 'POST', '/users', person)
    expect(created.status).toBe(201)
    expect((await api('super_admin', 'POST', '/users', person)).status).toBe(409)
    const signedIn = await login(person.email, created.body.password)
    expect(signedIn.status).toBe(200)
    const cookie = cookiesFrom(signedIn)

    const off = { full_name: person.full_name, active: false, roles: ['recruiter'] }
    expect((await api('super_admin', 'PUT', `/users/${created.body.id}`, off)).status).toBe(200)
    expect((await call('/admin/overview', { cookie })).status).toBe(401) // at once
    expect((await login(person.email, created.body.password)).status).not.toBe(200)
    expect((await api('super_admin', 'PUT', `/users/${staff.super_admin.id}`, { full_name: 'Me', active: true, roles: ['hr_admin'] })).status).toBe(400)
    const reset = await api('super_admin', 'POST', `/users/${created.body.id}/password`)
    expect(reset.body.password).not.toBe(PASSWORD)
  })
})
