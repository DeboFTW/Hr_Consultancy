import { api } from '../../services/api'

/** Fetches a short-lived link and starts the download. The server logs it. */
export async function downloadResume(id: string) {
  const { url } = await api<{ url: string }>(`/admin/resumes/${id}/download`)
  window.location.assign(url)
}
