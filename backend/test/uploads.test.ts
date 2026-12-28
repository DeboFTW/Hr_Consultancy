import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { runMaintenance } from '../src/modules/maintenance/cron'
import { admin, call, cookiesFrom, createStaff, env, HUMAN, login, ok, removeStaff } from './helpers'

const PDF = 'application/pdf'
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
let recruiter: { id: string; email: string }
beforeAll(async () => {
  recruiter = await createStaff('recruiter')
})
afterAll(removeStaff)

async function upload(content: string, fileName = 'cv.pdf', type = PDF) {
  const res = await call('/uploads/resume', { method: 'POST', body: { fileName, size: content.length, type, turnstileToken: HUMAN } })
  expect(res.status).toBe(201)
  const { uploadId, uploadUrl } = (await res.json()) as { uploadId: string; uploadUrl: string }
  const put = await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': type }, body: content })
  expect(put.ok).toBe(true)
  return uploadId
}
const verify = (id: string) => call(`/uploads/resume/${id}/verify`, { method: 'POST' })
const row = async (id: string) => (await admin().from('resumes').select('*').eq('id', id).maybeSingle()).data
const fileExists = async (path: string) => !(await admin().storage.from('resumes').info(path)).error

describe('resume uploads', () => {
  it('accepts a real PDF under a generated name', async () => {
    const id = await upload('%PDF-1.7 demo', '../../My CV <x>.pdf')
    expect((await verify(id)).status).toBe(200)
    const saved = await row(id)
    expect(saved.storage_path).toMatch(/^[0-9a-f-]{36}\.pdf$/)
    expect(saved.original_name).not.toMatch(/[<>/]/)
    expect(saved.verified_at).not.toBeNull()
  })

  it('accepts a DOCX by looking inside it', async () => {
    const id = await upload('PK\x03\x04......[Content_Types].xml....word/document.xml....', 'cv.docx', DOCX)
    expect((await verify(id)).status).toBe(200)
  })

  it('deletes a file whose contents do not match', async () => {
    const id = await upload('MZ this is not a pdf')
    const { storage_path } = await row(id)
    expect((await verify(id)).status).toBe(400)
    expect(await row(id)).toBeNull()
    expect(await fileExists(storage_path)).toBe(false)
  })

  it('refuses other types and large files before issuing a URL', async () => {
    for (const body of [
      { fileName: 'a.exe', size: 10, type: 'application/x-msdownload' },
      { fileName: 'a.pdf', size: 10, type: DOCX },
      { fileName: 'a.pdf', size: 3 * 1024 * 1024, type: PDF },
      { fileName: 'a.pdf', size: 0, type: PDF },
    ]) {
      expect((await call('/uploads/resume', { method: 'POST', body: { ...body, turnstileToken: HUMAN } })).status).toBe(400)
    }
  })

  it('enforces the real size even when a smaller one was declared', async () => {
    const res = await call('/uploads/resume', { method: 'POST', body: { fileName: 'cv.pdf', size: 10, type: PDF, turnstileToken: HUMAN } })
    const { uploadId, uploadUrl } = (await res.json()) as any
    await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': PDF }, body: `%PDF-${'x'.repeat(2 * 1024 * 1024)}` })
    expect((await verify(uploadId)).status).toBe(400)
    expect(await row(uploadId)).toBeNull()
  })

  it('needs the security check', async () => {
    for (const turnstileToken of ['', 'robot']) {
      const res = await call('/uploads/resume', { method: 'POST', body: { fileName: 'cv.pdf', size: 10, type: PDF, turnstileToken } })
      expect(res.status).toBe(403)
    }
  })

  it('has no public URL', async () => {
    const id = await upload('%PDF-1.7 private')
    const { storage_path } = await row(id)
    const res = await fetch(`${env.SUPABASE_URL}/storage/v1/object/public/resumes/${storage_path}`)
    expect(res.ok).toBe(false)
  })
})

describe('staff download', () => {
  it('needs a session and a verified, saved resume, and is logged', async () => {
    const id = await upload('%PDF-1.7 download me')
    const cookie = cookiesFrom(await login(recruiter.email))
    expect((await call(`/admin/resumes/${id}/download`)).status).toBe(401)
    expect((await call(`/admin/resumes/${id}/download`, { cookie })).status).toBe(404) // not verified yet

    await verify(id)
    const res = await call(`/admin/resumes/${id}/download`, { cookie })
    expect(res.status).toBe(200)
    const { url } = (await res.json()) as { url: string }
    expect(await (await fetch(url)).text()).toBe('%PDF-1.7 download me')

    const log = await ok(admin().from('audit_log').select('actor_id, action').eq('entity_id', id))
    expect(log).toEqual([{ actor_id: recruiter.id, action: 'resume.download' }])
  })
})

describe('daily maintenance', () => {
  it('removes abandoned uploads after a day and flags old candidates', async () => {
    const old = await upload('%PDF-1.7 abandoned')
    const fresh = await upload('%PDF-1.7 fresh')
    await ok(admin().from('resumes').update({ created_at: '2020-01-01' }).eq('id', old).select('id'))
    const { storage_path } = await row(old)
    const candidate = await ok(
      admin().from('candidates').insert({ full_name: 'Old', email: 'old@test.local', mobile: '1', created_at: '2020-01-01' }).select('id').single(),
    )

    await runMaintenance(env)

    expect(await row(old)).toBeNull()
    expect(await fileExists(storage_path)).toBe(false)
    expect(await row(fresh)).not.toBeNull()
    const flagged = await ok(admin().from('candidates').select('retention_review_at').eq('id', candidate.id).single())
    expect(flagged.retention_review_at).not.toBeNull()
    await admin().from('candidates').delete().eq('id', candidate.id)
  })
})
