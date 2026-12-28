import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import type { Env } from '../../config/env'
import { ApiError, unwrap } from '../../utils/errors'
import { adminClient, publicClient } from '../../utils/supabase'
import { matchesSignature, resumeTypes, type ResumeExtension } from './signature'

const BUCKET = 'resumes'

export const uploadSchema = z.object({
  fileName: z.string().min(1).max(200),
  size: z.number().int().positive('The file is empty.'),
  type: z.string().max(150),
})

async function maxBytes(env: Env) {
  const row = unwrap(await publicClient(env).from('website_settings').select('value').eq('key', 'resume_max_bytes').single())
  return Number(row.value)
}

const tooLarge = (limit: number) => new ApiError(400, `The file must be ${Math.floor(limit / 1024 / 1024)} MB or smaller.`)

/** Records a pending upload and returns a short-lived URL the browser can PUT the file to. */
export async function createUpload(env: Env, file: z.infer<typeof uploadSchema>) {
  const ext = file.fileName.split('.').pop()?.toLowerCase() as ResumeExtension
  if (!(ext in resumeTypes) || file.type !== resumeTypes[ext]) {
    throw new ApiError(400, 'Upload a PDF, DOC or DOCX file.')
  }
  const limit = await maxBytes(env)
  if (file.size > limit) throw tooLarge(limit)

  const admin = adminClient(env)
  const path = `${crypto.randomUUID()}.${ext}` // the visitor's file name never reaches storage
  const row = unwrap(
    await admin
      .from('resumes')
      .insert({
        storage_path: path,
        original_name: file.fileName.replace(/[^\p{L}\p{N} ._-]/gu, '_'),
        mime_type: file.type,
        size_bytes: file.size,
      })
      .select('id')
      .single(),
  )
  const signed = unwrap(await admin.storage.from(BUCKET).createSignedUploadUrl(path))
  return { uploadId: row.id as string, uploadUrl: signed.signedUrl }
}

async function readRange(admin: SupabaseClient, path: string, range: string) {
  const { signedUrl } = unwrap(await admin.storage.from(BUCKET).createSignedUrl(path, 60))
  const response = await fetch(signedUrl, { headers: { Range: `bytes=${range}` } })
  if (!response.ok) throw new Error(`Could not read upload: ${response.status}`)
  return new Uint8Array(await response.arrayBuffer())
}

export async function removeResumes(admin: SupabaseClient, rows: { id: string; storage_path: string }[]) {
  if (!rows.length) return
  unwrap(await admin.storage.from(BUCKET).remove(rows.map((r) => r.storage_path)))
  unwrap(await admin.from('resumes').delete().in('id', rows.map((r) => r.id)).select('id'))
}

/**
 * Checks an uploaded file before any record may use it. A file that fails is
 * deleted at once. Public submissions must call this and attach only verified rows.
 */
export async function verifyUpload(env: Env, id: string) {
  const admin = adminClient(env)
  const { data: row, error } = await admin
    .from('resumes')
    .select('id, storage_path, verified_at')
    .eq('id', id)
    .is('candidate_id', null)
    .maybeSingle()
  if (error) throw error
  if (!row) throw new ApiError(404, 'Upload not found. Please upload the file again.')
  if (row.verified_at) return

  const info = await admin.storage.from(BUCKET).info(row.storage_path)
  if (info.error) throw new ApiError(400, 'The file did not finish uploading. Please try again.')

  const size = Number(info.data.size)
  const limit = await maxBytes(env)
  const ext = row.storage_path.split('.').pop() as ResumeExtension
  let problem: ApiError | null = null
  if (!size || size > limit) problem = tooLarge(limit)
  else {
    const head = await readRange(admin, row.storage_path, '0-7')
    const tail = ext === 'docx' ? await readRange(admin, row.storage_path, `${Math.max(0, size - 65536)}-`) : head
    if (!matchesSignature(ext, head, tail)) {
      problem = new ApiError(400, 'The file contents do not match a PDF or Word document.')
    }
  }
  if (problem) {
    await removeResumes(admin, [row])
    throw problem
  }
  unwrap(await admin.from('resumes').update({ verified_at: new Date().toISOString(), size_bytes: size }).eq('id', id).select('id'))
}
