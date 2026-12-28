// Public form rules, used by the browser for quick feedback and by the API as the authority.
import { z } from 'zod'

/** Bump the version whenever the wording changes: it is stored with every consent. */
export const CONSENT_VERSION = '2026-12-28'
export const CONSENT_TEXT =
  'I consent to the collection and processing of my information for recruitment purposes and agree to the Privacy Policy.'

export const qualifications = [
  'Secondary (10th)', 'Higher secondary (12th)', 'ITI / Trade certificate', 'Diploma', "Bachelor's degree",
  "Master's degree", 'Professional qualification (CA, CS, CMA, LLB)', 'Doctorate', 'Other',
] as const

export const functionAreas = [
  'Accounts and Finance', 'Administration', 'Engineering', 'Human Resources', 'Operations', 'Procurement and Supply Chain',
  'Quality and Safety', 'Sales and Marketing', 'Other',
] as const

export const experienceLevels = ['Entry level (0-2 years)', 'Mid level (3-7 years)', 'Senior (8-14 years)', 'Leadership (15+ years)', 'Mixed'] as const
export const timelines = ['Immediately', 'Within 1 month', '1 to 3 months', 'More than 3 months'] as const

const text = (label: string, max = 120) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `Keep this under ${max} characters.`)
const optional = (max = 120) => z.string().trim().max(max, `Keep this under ${max} characters.`)
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254))
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number.')
  .refine((v) => v.replace(/\D/g, '').length >= 7, 'Enter a valid phone number.')
/** A number typed into a text box; blank means not given. */
const optionalNumber = (max: number, message: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+(\.\d)?$/.test(v) && Number(v) <= max), message)
const consent = z.boolean().refine((v) => v, 'Please tick the box to continue.')

export const contactSchema = z.object({
  name: text('your name'),
  phone,
  email,
  subject: text('a subject', 150),
  message: text('your message', 3000),
})

export const consultationSchema = z.object({
  name: text('your name'),
  email,
  subject: text('a subject', 150),
  message: text('your message', 3000),
})

export const employerSchema = z.object({
  companyName: text('your company name'),
  contactPerson: text('your name'),
  designation: text('your designation'),
  email,
  phone,
  industry: text('your industry'),
  location: text('the job location'),
  rolesNeeded: text('the roles you need', 500),
  positions: z.string().trim().regex(/^[1-9]\d{0,3}$/, 'Enter a number from 1 to 9999.'),
  experienceLevel: z.enum(experienceLevels, 'Choose an experience level.'),
  timeline: z.enum(timelines, 'Choose a timeline.'),
  message: optional(3000),
  consent,
})

export const candidateSchema = z.object({
  fullName: text('your full name'),
  email,
  mobile: phone,
  location: text('your location'),
  currentCompany: optional(),
  designation: optional(),
  experienceYears: z
    .string()
    .trim()
    .min(1, 'Enter your total experience (0 if none).')
    .refine((v) => /^\d+(\.\d)?$/.test(v) && Number(v) <= 60, 'Enter years, for example 4 or 4.5.'),
  salaryInr: optionalNumber(1_000_000_000, 'Enter the yearly amount in rupees, digits only.'),
  qualification: z.enum(qualifications, 'Choose your qualification.'),
  institute: text('your institute', 160),
  profileArea: text('an industry or function'),
  skills: text('at least one skill', 500).refine(
    (v) => splitSkills(v).length <= 30 && splitSkills(v).every((s) => s.length <= 50),
    'Use up to 30 skills of 50 characters each, separated by commas.',
  ),
  portfolioUrl: optional(300).refine((v) => v === '' || /^https?:\/\/[^\s.]+\.\S+$/i.test(v), 'Enter a full link, starting with https://'),
  consent,
})

export const applicationSchema = z.object({
  fullName: text('your full name'),
  email,
  mobile: phone,
  location: text('your location'),
  experienceYears: z
    .string()
    .trim()
    .min(1, 'Enter your total experience (0 if none).')
    .refine((v) => /^\d+(\.\d)?$/.test(v) && Number(v) <= 60, 'Enter years, for example 4 or 4.5.'),
  currentCompany: optional(),
  note: optional(2000),
  consent,
})

export function splitSkills(value: string): string[] {
  const seen = new Map<string, string>()
  for (const skill of value.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (!seen.has(skill.toLowerCase())) seen.set(skill.toLowerCase(), skill)
  }
  return [...seen.values()]
}

export type ContactForm = z.input<typeof contactSchema>
export type ConsultationForm = z.input<typeof consultationSchema>
export type EmployerForm = z.input<typeof employerSchema>
export type ApplicationForm = z.input<typeof applicationSchema>
export type CandidateForm = z.input<typeof candidateSchema>
