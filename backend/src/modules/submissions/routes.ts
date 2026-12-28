import { Hono, type Context } from 'hono'
import { z } from 'zod'
import {
  applicationSchema, candidateSchema, consultationSchema, contactSchema, employerSchema, splitSkills, CONSENT_TEXT, CONSENT_VERSION,
} from '../../../../shared/forms'
import type { Env } from '../../config/env'
import { clientIp, enforceLimit } from '../../middleware/security'
import { alertStaff, dashboardUrl, mailCandidate } from '../email/send'
import * as email from '../email/templates'
import { requireHuman } from '../../middleware/turnstile'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import { verifyUpload } from '../resumes/service'

type Ctx = Context<{ Bindings: Env }>

const token = z.string().max(2048).default('')
const consentVersion = z.literal(CONSENT_VERSION, 'The consent wording has changed. Please reload the page.')

async function limit(c: Ctx, form: string) {
  const ip = clientIp((n) => c.req.header(n))
  await enforceLimit(c.env.PUBLIC_LIMITER, `${form}:${ip}`)
  return ip
}

export const submissionRoutes = new Hono<{ Bindings: Env }>()
  .post('/contact', async (c) => {
    const ip = await limit(c, 'contact')
    const { turnstileToken, ...form } = await parseBody(c.req, contactSchema.extend({ turnstileToken: token }))
    await requireHuman(c.env, turnstileToken, ip)
    const row = unwrap(await adminClient(c.env).from('enquiries').insert({ type: 'contact', ...form }).select('reference').single())
    await alertStaff(c, () => email.contactMessage(form.name, row.reference, dashboardUrl(c.env, 'enquiries')))
    return c.json({ reference: row.reference }, 201)
  })
  .post('/consultation', async (c) => {
    const ip = await limit(c, 'consultation')
    const schema = consultationSchema.extend({ turnstileToken: token, service: z.string().max(60) })
    const { turnstileToken, service, ...form } = await parseBody(c.req, schema)
    await requireHuman(c.env, turnstileToken, ip)
    const db = adminClient(c.env)
    const { data: match, error } = await db.from('services').select('id, title').eq('slug', service).maybeSingle()
    if (error) throw error
    if (!match) throw new ApiError(400, 'Unknown service.')
    const row = unwrap(await db.from('consultation_requests').insert({ ...form, service_id: match.id }).select('reference').single())
    await alertStaff(c, () => email.consultationRequest(form.name, match.title, row.reference, dashboardUrl(c.env, 'enquiries')))
    return c.json({ reference: row.reference }, 201)
  })
  .post('/employer', async (c) => {
    const ip = await limit(c, 'employer')
    const schema = employerSchema.extend({ turnstileToken: token, consentVersion })
    const { turnstileToken, consent: _, ...form } = await parseBody(c.req, schema)
    await requireHuman(c.env, turnstileToken, ip)
    const payload = { ...form, consentText: CONSENT_TEXT }
    const reference = unwrap(await adminClient(c.env).rpc('submit_employer_enquiry', { payload }))
    await alertStaff(c, () => email.employerEnquiry(form.contactPerson, form.companyName, String(reference), dashboardUrl(c.env, 'enquiries')))
    return c.json({ reference }, 201)
  })
  // No Turnstile token here: the upload that "uploadId" names already needed one,
  // and each verified upload can be used for one submission only.
  .post('/cv', async (c) => {
    await limit(c, 'cv')
    const schema = candidateSchema.extend({ uploadId: z.uuid('Upload your resume.'), consentVersion })
    const { consent: _, skills, ...form } = await parseBody(c.req, schema)
    await verifyUpload(c.env, form.uploadId)
    const payload = { ...form, skills: splitSkills(skills), consentText: CONSENT_TEXT }
    const { data: reference, error } = await adminClient(c.env).rpc('submit_candidate', { payload })
    if (error?.message === 'resume_unavailable') throw new ApiError(409, 'Please upload your resume again.')
    if (error) throw error
    await alertStaff(c, () => email.cvSubmitted(form.fullName, String(reference), dashboardUrl(c.env, 'candidates')))
    await mailCandidate(c, async (company) => ({ to: form.email, message: email.cvReceived(company, String(reference)) }))
    // The same answer whether or not this email has sent a CV before.
    return c.json({ reference }, 201)
  })
  // One application per email per job: the database refuses a second one.
  .post('/application', async (c) => {
    await limit(c, 'application')
    const schema = applicationSchema.extend({ jobId: z.uuid(), uploadId: z.uuid('Upload your resume.'), consentVersion })
    const { consent: _, ...form } = await parseBody(c.req, schema)
    await verifyUpload(c.env, form.uploadId)
    const payload = { ...form, consentText: CONSENT_TEXT }
    const { data: reference, error } = await adminClient(c.env).rpc('submit_application', { payload })
    if (error?.message === 'job_unavailable') throw new ApiError(404, 'This job is no longer open.')
    if (error?.message === 'resume_unavailable') throw new ApiError(409, 'Please upload your resume again.')
    if (error?.code === '23505' && error.message.includes('one_application_per_email_per_job')) {
      // Says nothing about who applied, when, or with what.
      throw new ApiError(409, 'An application with this email has already been received for this job.')
    }
    if (error) throw error
    const jobTitle = async () => unwrap(await adminClient(c.env).from('jobs').select('title').eq('id', form.jobId).single()).title as string
    await alertStaff(c, async () => email.newApplication(form.fullName, await jobTitle(), String(reference), dashboardUrl(c.env, 'applications')))
    await mailCandidate(c, async (company) => ({ to: form.email, message: email.applicationReceived(company, await jobTitle(), String(reference)) }))
    return c.json({ reference }, 201)
  })
