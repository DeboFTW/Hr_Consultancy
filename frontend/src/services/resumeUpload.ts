import { api } from './api'

const types: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

/** A message if the file cannot be accepted. The server checks again, including the contents. */
export function resumeProblem(file: File | undefined, maxBytes: number): string {
  if (!file) return 'Attach your resume.'
  if (!types[file.name.split('.').pop()?.toLowerCase() ?? '']) return 'Upload a PDF, DOC or DOCX file.'
  if (file.size === 0) return 'The file is empty.'
  if (file.size > maxBytes) return `The file must be ${Math.floor(maxBytes / 1024 / 1024)} MB or smaller.`
  return ''
}

/** Sends the file straight to private storage and has the server check it. */
export async function uploadResume(file: File, turnstileToken: string): Promise<string> {
  const type = types[file.name.split('.').pop()!.toLowerCase()]
  const { uploadId, uploadUrl } = await api<{ uploadId: string; uploadUrl: string }>('/uploads/resume', {
    fileName: file.name, size: file.size, type, turnstileToken,
  })
  const put = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body: file }).catch(() => null)
  if (!put?.ok) throw new Error('The upload did not finish. Check your connection and try again.')
  await api(`/uploads/resume/${uploadId}/verify`, {})
  return uploadId
}
