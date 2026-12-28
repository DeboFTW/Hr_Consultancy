import { afterAll, describe, expect, it } from 'vitest'
import { CONSENT_TEXT, CONSENT_VERSION } from '../../shared/forms'
import { admin, anon, call, env, HUMAN, ok } from './helpers'

const tag = crypto.randomUUID().slice(0, 8)
const email = `form-${tag}@test.local`
const post = (path: string, body: object, bindings = env) => call(`/forms/${path}`, { method: 'POST', body }, bindings)

const contact = { name: 'A Person', phone: '+91 98765 43210', email, subject: 'Hello', message: 'A message', turnstileToken: HUMAN }
const employer = {
  companyName: 'Acme', contactPerson: 'A Person', designation: 'HR', email, phone: '9876543210', industry: 'Cement',
  location: 'Pune', rolesNeeded: 'Engineers', positions: '4', experienceLevel: 'Mid level (3-7 years)', timeline: 'Immediately',
  message: '', consent: true, consentVersion: CONSENT_VERSION, turnstileToken: HUMAN,
}
const cv = {
  fullName: 'A Candidate', email: email.toUpperCase(), mobile: '9876543210', location: 'Pune', currentCompany: '', designation: '',
  experienceYears: '4.5', salaryInr: '600000', qualification: 'Diploma', institute: 'Institute', profileArea: 'Cement',
  skills: 'Welding, welding , Safety', portfolioUrl: '', consent: true, consentVersion: CONSENT_VERSION,
}

async function upload(content = '%PDF-1.7 cv') {
  const res = await call('/uploads/resume', {
    method: 'POST', body: { fileName: 'cv.pdf', size: content.length, type: 'application/pdf', turnstileToken: HUMAN },
  })
  const { uploadId, uploadUrl } = (await res.json()) as { uploadId: string; uploadUrl: string }
  await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': 'application/pdf' }, body: content })
  return uploadId
}
const candidates = () => ok(admin().from('candidates').select('*, resumes(id), candidate_skills(skill), candidate_education(qualification), consent_records(consent_version, consent_text, consented_at)').eq('email_normalised', email))

afterAll(async () => {
  const db = admin()
  const rows = await ok(db.from('resumes').select('storage_path, candidates!inner(email_normalised)').eq('candidates.email_normalised', email))
  if (rows.length) await db.storage.from('resumes').remove(rows.map((r) => r.storage_path))
  await db.from('candidates').delete().eq('email_normalised', email)
  await db.from('enquiries').delete().eq('email', email)
  await db.from('consultation_requests').delete().eq('email', email)
})

describe('contact and consultation', () => {
  it('saves a contact enquiry and returns a reference', async () => {
    const res = await post('contact', contact)
    expect(res.status).toBe(201)
    const { reference } = (await res.json()) as { reference: string }
    expect(reference).toMatch(/^ENQ-/)
    const row = await ok(admin().from('enquiries').select('type, status, subject').eq('reference', reference).single())
    expect(row).toEqual({ type: 'contact', status: 'new', subject: 'Hello' })
  })

  it('saves a consultation request against the service', async () => {
    const { phone: _, ...body } = contact
    const res = await post('consultation', { ...body, service: 'bulk-hiring' })
    expect(res.status).toBe(201)
    const { reference } = (await res.json()) as { reference: string }
    const row = await ok(admin().from('consultation_requests').select('services(slug)').eq('reference', reference).single())
    expect((row as any).services.slug).toBe('bulk-hiring')
    expect((await post('consultation', { ...body, service: 'nope' })).status).toBe(400)
  })

  it('validates, needs the security check and is rate limited', async () => {
    expect((await post('contact', { ...contact, email: 'x' })).status).toBe(400)
    expect((await post('contact', { ...contact, phone: '-------' })).status).toBe(400)
    expect((await post('contact', { ...contact, turnstileToken: 'robot' })).status).toBe(403)
    expect((await post('contact', contact, { ...env, TURNSTILE_SECRET_KEY: undefined })).status).toBe(403)
    expect((await post('contact', contact, { ...env, PUBLIC_LIMITER: { limit: async () => ({ success: false }) } })).status).toBe(429)
  })
})

describe('employer enquiry', () => {
  it('saves every field with a consent record', async () => {
    const res = await post('employer', employer)
    expect(res.status).toBe(201)
    const { reference } = (await res.json()) as { reference: string }
    const row = await ok(admin().from('enquiries').select('type, company_name, positions, industries(name), consent_records(consent_version, consent_text)').eq('reference', reference).single())
    expect(row).toEqual({
      type: 'employer', company_name: 'Acme', positions: 4, industries: { name: 'Cement' },
      consent_records: [{ consent_version: CONSENT_VERSION, consent_text: CONSENT_TEXT }],
    })
  })

  it('refuses without consent or with old consent wording', async () => {
    expect((await post('employer', { ...employer, consent: false })).status).toBe(400)
    expect((await post('employer', { ...employer, consentVersion: '2000-01-01' })).status).toBe(400)
  })
})

describe('Submit CV', () => {
  it('creates the candidate with resume, education, skills and consent', async () => {
    const res = await post('cv', { ...cv, uploadId: await upload() })
    expect(res.status).toBe(201)
    expect(((await res.json()) as any).reference).toMatch(/^CV-[0-9A-F]{8}$/)
    const [row] = (await candidates()) as any[]
    expect(row.experience_years).toBe(4.5)
    expect(row.salary_inr).toBe(600000)
    expect(row.industry_id).not.toBeNull()
    expect(row.resumes).toHaveLength(1)
    expect(row.candidate_skills.map((s: any) => s.skill).sort()).toEqual(['Safety', 'Welding'])
    expect(row.candidate_education).toEqual([{ qualification: 'Diploma' }])
    expect(row.consent_records[0]).toMatchObject({ consent_version: CONSENT_VERSION, consent_text: CONSENT_TEXT })
    expect(row.consent_records[0].consented_at).toBeTruthy()
  })

  it('never overwrites: the same email gets a new record and the same kind of answer', async () => {
    const before = (await candidates()) as any[]
    const res = await post('cv', { ...cv, fullName: 'Someone Else', uploadId: await upload() })
    expect(res.status).toBe(201)
    expect(Object.keys((await res.json()) as object)).toEqual(['reference'])
    const after = (await candidates()) as any[]
    expect(after).toHaveLength(before.length + 1)
    for (const old of before) expect(after.find((r) => r.id === old.id)).toEqual(old)
  })

  it('will not reuse a resume, and leaves nothing behind when it refuses', async () => {
    const uploadId = await upload()
    expect((await post('cv', { ...cv, uploadId })).status).toBe(201)
    const count = (await candidates()).length
    expect((await post('cv', { ...cv, uploadId })).status).toBe(404)
    expect((await post('cv', { ...cv, uploadId: crypto.randomUUID() })).status).toBe(404)
    expect((await post('cv', { ...cv, uploadId: await upload('MZ not a pdf') })).status).toBe(400)
    expect((await post('cv', { ...cv })).status).toBe(400)
    expect(await candidates()).toHaveLength(count)
  })

  it('cannot be written directly by visitors', async () => {
    for (const fn of ['submit_candidate', 'submit_employer_enquiry']) {
      expect((await anon().rpc(fn, { payload: {} })).error?.code).toBe('42501')
    }
  })
})
