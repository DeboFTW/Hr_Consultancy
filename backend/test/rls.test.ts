// The database rules, tested as each kind of user, without going through the API.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { admin, anon, createStaff, ok, removeStaff, signedInClient } from './helpers'

type Db = Awaited<ReturnType<typeof signedInClient>>
let superAdmin: Db, hr: Db, recruiter: Db, nobody: Db
let recruiterId: string
const ids = { candidate: '', assigned: '', unassigned: '', draft: '', expired: '', confidential: '', company: '', enquiry: '' }

const personal = ['profiles', 'roles', 'user_roles', 'candidates', 'candidate_education', 'candidate_skills', 'resumes',
  'companies', 'jobs', 'job_assignments', 'job_applications', 'application_history', 'interviews', 'recruiter_notes',
  'enquiries', 'consultation_requests', 'consent_records', 'audit_log']

beforeAll(async () => {
  const users = await Promise.all((['super_admin', 'hr_admin', 'recruiter'] as const).map((r) => createStaff(r)))
  const outsider = await createStaff(null)
  recruiterId = users[2].id
  ;[superAdmin, hr, recruiter, nobody] = await Promise.all([...users, outsider].map((u) => signedInClient(u.email)))

  const db = admin()
  ids.company = (await ok(db.from('companies').insert({ name: 'Secret Ltd' }).select('id').single())).id
  const job = async (values: object) =>
    (await ok(db.from('jobs').insert({ title: 'RLS test', location: 'X', employment_type: 'full_time', company_id: ids.company, status: 'published', ...values }).select('id').single())).id
  ids.assigned = await job({})
  ids.unassigned = await job({ status: 'closed' })
  ids.draft = await job({ status: 'draft' })
  ids.expired = await job({ deadline: '2020-01-01' })
  ids.confidential = await job({ confidential: true })
  await ok(db.from('job_assignments').insert({ job_id: ids.assigned, user_id: recruiterId }))
  ids.candidate = (await ok(db.from('candidates').insert({ full_name: 'C', email: ' Person@Test.local ', mobile: '1' }).select('id').single())).id
  ids.enquiry = (await ok(db.from('enquiries').insert({ type: 'contact', name: 'E', email: 'e@test.local', phone: '1' }).select('id').single())).id
})

afterAll(async () => {
  const db = admin()
  const jobs = [ids.assigned, ids.unassigned, ids.draft, ids.expired, ids.confidential]
  await db.from('job_applications').delete().in('job_id', jobs)
  await db.from('jobs').delete().in('id', jobs)
  await db.from('companies').delete().eq('id', ids.company)
  await db.from('candidates').delete().eq('id', ids.candidate)
  await db.from('enquiries').delete().eq('id', ids.enquiry)
  await removeStaff()
})

describe('anonymous visitors', () => {
  it.each(personal)('cannot read %s', async (table) => {
    const { data, error } = await anon().from(table).select('*')
    expect(error?.code).toBe('42501')
    expect(data).toBeNull()
  })

  it('cannot write anything', async () => {
    expect((await anon().from('enquiries').insert({ type: 'contact', name: 'x', email: 'x', phone: '1' })).error).not.toBeNull()
    expect((await anon().from('services').update({ title: 'hacked' }).neq('title', '')).error).not.toBeNull()
    expect((await anon().rpc('flag_retention')).error).not.toBeNull()
    expect((await anon().storage.from('resumes').list()).data ?? []).toEqual([])
  })

  it('sees only public settings and approved content', async () => {
    const settings = await ok(anon().from('website_settings').select('key'))
    expect(settings.map((s) => s.key)).not.toContain('retention_months')
    const row = await ok(admin().from('testimonials').insert({ name: 'Hidden', designation: 'd', company: 'c', body: 'b' }).select('id').single())
    expect(await ok(anon().from('testimonials').select('id').eq('id', row.id))).toEqual([])
    await admin().from('testimonials').delete().eq('id', row.id)
  })

  it('sees published, unexpired jobs, with confidential company names hidden', async () => {
    const jobs = await ok(anon().from('public_jobs').select('id, company_name').in('id', Object.values(ids).filter(Boolean)))
    expect(jobs.map((j) => j.id).sort()).toEqual([ids.assigned, ids.confidential].sort())
    expect(jobs.find((j) => j.id === ids.confidential)!.company_name).toBeNull()
    expect(jobs.find((j) => j.id === ids.assigned)!.company_name).toBe('Secret Ltd')
  })
})

describe('a signed-in user with no role', () => {
  it('sees no personal data and cannot give themselves a role', async () => {
    for (const table of ['candidates', 'jobs', 'enquiries', 'audit_log', 'roles']) {
      expect(await ok(nobody.from(table).select('id'))).toEqual([])
    }
    const role = await ok(admin().from('roles').select('id').eq('key', 'super_admin').single())
    expect((await nobody.from('user_roles').insert({ user_id: recruiterId, role_id: role.id })).error?.code).toBe('42501')
  })
})

describe('recruiter', () => {
  it('views and edits only assigned jobs, and cannot create them', async () => {
    const seen = await ok(recruiter.from('jobs').select('id'))
    expect(seen.map((j) => j.id)).toEqual([ids.assigned])
    expect(await ok(recruiter.from('jobs').update({ title: 'RLS edited' }).eq('id', ids.assigned).select('id'))).toHaveLength(1)
    expect(await ok(recruiter.from('jobs').update({ title: 'nope' }).eq('id', ids.draft).select('id'))).toEqual([])
    for (const change of [{ status: 'closed' }, { confidential: true }, { company_id: null }]) {
      expect((await recruiter.from('jobs').update(change).eq('id', ids.assigned)).error?.code).toBe('42501')
    }
    expect((await recruiter.from('jobs').insert({ title: 't', location: 'l', employment_type: 'full_time' })).error?.code).toBe('42501')
  })

  it('works with candidates but cannot delete them', async () => {
    expect(await ok(recruiter.from('candidates').update({ location: 'Pune' }).eq('id', ids.candidate).select('id'))).toHaveLength(1)
    expect(await ok(recruiter.from('candidates').delete().eq('id', ids.candidate).select('id'))).toEqual([])
  })

  it('cannot see enquiries, settings edits or the audit log', async () => {
    expect(await ok(recruiter.from('enquiries').select('id'))).toEqual([])
    expect(await ok(recruiter.from('audit_log').select('id'))).toEqual([])
    expect(await ok(recruiter.from('website_settings').update({ value: 'x' }).eq('key', 'intro').select('id'))).toEqual([])
  })

  it('cannot change a note written by someone else', async () => {
    const other = await ok(admin().from('profiles').select('id').neq('id', recruiterId).limit(1).single())
    const note = await ok(admin().from('recruiter_notes').insert({ candidate_id: ids.candidate, body: 'theirs', author_id: other.id }).select('id').single())
    expect(await ok(recruiter.from('recruiter_notes').update({ body: 'mine', author_id: recruiterId }).eq('id', note.id).select('id'))).toEqual([])
  })

  it('cannot sign a note as someone else', async () => {
    const base = { candidate_id: ids.candidate, body: 'note' }
    expect((await recruiter.from('recruiter_notes').insert({ ...base, author_id: recruiterId })).error).toBeNull()
    const other = await ok(admin().from('profiles').select('id').neq('id', recruiterId).limit(1).single())
    expect((await recruiter.from('recruiter_notes').insert({ ...base, author_id: other.id })).error?.code).toBe('42501')
  })
})

describe('HR admin and Super Admin', () => {
  it('HR admin handles enquiries and content but not settings or users', async () => {
    expect(await ok(hr.from('enquiries').update({ status: 'contacted' }).eq('id', ids.enquiry).select('id'))).toHaveLength(1)
    expect(await ok(hr.from('services').update({ sort: 1 }).eq('slug', 'executive-search').select('id'))).toHaveLength(1)
    expect(await ok(hr.from('website_settings').update({ value: 'x' }).eq('key', 'intro').select('id'))).toEqual([])
    expect(await ok(hr.from('profiles').update({ active: false }).eq('id', recruiterId).select('id'))).toEqual([])
  })

  it('Super Admin manages users', async () => {
    expect(await ok(superAdmin.from('profiles').update({ full_name: 'Renamed' }).eq('id', recruiterId).select('id'))).toHaveLength(1)
  })

  it('nobody can rewrite history or forge audit entries', async () => {
    expect((await superAdmin.from('audit_log').insert({ action: 'x', entity: 'y' })).error?.code).toBe('42501')
    expect((await superAdmin.from('application_history').delete().neq('id', ids.candidate)).error?.code).toBe('42501')
  })
})

describe('applications', () => {
  it('allows one application per email per job and records history', async () => {
    const apply = (job_id: string, email_normalised: string) =>
      admin().from('job_applications').insert({ job_id, candidate_id: ids.candidate, email_normalised }).select('id, reference').single()

    const first = await apply(ids.assigned, 'person@test.local')
    expect(first.error).toBeNull()
    expect(first.data!.reference).toMatch(/^APP-[0-9A-F]{8}$/)
    expect((await apply(ids.assigned, 'person@test.local')).error?.code).toBe('23505')
    expect((await apply(ids.assigned, 'Person@test.local')).error?.code).toBe('23514') // must be normalised
    expect((await apply(ids.confidential, 'person@test.local')).error).toBeNull()

    await ok(recruiter.from('job_applications').update({ status: 'shortlisted' }).eq('id', first.data!.id).select('id'))
    const history = await ok(hr.from('application_history').select('from_status, to_status, changed_by').eq('application_id', first.data!.id).order('created_at'))
    expect(history).toEqual([
      { from_status: null, to_status: 'received', changed_by: null },
      { from_status: 'received', to_status: 'shortlisted', changed_by: recruiterId },
    ])
  })

  it('stamps the publish time', async () => {
    const job = await ok(admin().from('jobs').select('published_at').eq('id', ids.assigned).single())
    expect(job.published_at).not.toBeNull()
  })

  it('stores the normalised email on candidates', async () => {
    const c = await ok(admin().from('candidates').select('email_normalised').eq('id', ids.candidate).single())
    expect(c.email_normalised).toBe('person@test.local')
  })
})
