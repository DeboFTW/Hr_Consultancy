import { describe, expect, it } from 'vitest'
import { can } from '../src/config/permissions'
import { matchesSignature } from '../src/modules/resumes/signature'
import { toPublicJob } from '../src/modules/content/format'

const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0))
const pdf = bytes('%PDF-1.7')
const doc = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
const zip = bytes('PK\x03\x04....')

describe('file signatures', () => {
  it('accepts matching content', () => {
    expect(matchesSignature('pdf', pdf, pdf)).toBe(true)
    expect(matchesSignature('doc', doc, doc)).toBe(true)
    expect(matchesSignature('docx', zip, bytes('..[Content_Types].xml..word/document.xml..'))).toBe(true)
  })
  it('rejects renamed files, including a plain zip called .docx', () => {
    expect(matchesSignature('pdf', bytes('MZ\x90\x00'), pdf)).toBe(false)
    expect(matchesSignature('doc', pdf, pdf)).toBe(false)
    expect(matchesSignature('docx', zip, bytes('..photos/cat.jpg..'))).toBe(false)
  })
})

describe('permission table', () => {
  it('follows the spec', () => {
    expect(can(['recruiter'], 'candidates.manage')).toBe(true)
    expect(can(['recruiter'], 'candidates.delete')).toBe(false)
    expect(can(['recruiter'], 'enquiries.manage')).toBe(false)
    expect(can(['hr_admin'], 'content.manage')).toBe(true)
    expect(can(['hr_admin'], 'users.manage')).toBe(false)
    expect(can(['super_admin'], 'settings.manage')).toBe(true)
    expect(can([], 'candidates.manage')).toBe(false)
  })
})

describe('public job format', () => {
  const row = { id: '1', title: 't', location: 'l', experience_min: 3, experience_max: 5, employment_type: 'full_time', salary_min: 600000, salary_max: 800000 }
  it('formats experience, type and salary', () => {
    expect(toPublicJob(row)).toMatchObject({ experience: '3-5 years', type: 'Full time', salary: '₹6-8 LPA' })
    expect(toPublicJob({ ...row, experience_max: null, salary_min: null, salary_max: null })).toMatchObject({ experience: '3+ years', salary: undefined })
  })
})
