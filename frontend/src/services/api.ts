export class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

/** Same-origin JSON request. Session cookies are HTTP-only and sent automatically. */
export async function api<T>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new RequestError(0, 'Could not reach the server. Check your connection.')
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new RequestError(response.status, data?.error ?? 'Something went wrong. Please try again.')
  }
  return data as T
}
