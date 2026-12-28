import type { Env } from '../config/env'
import { ApiError } from '../utils/errors'

export const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** Fails closed: without a secret or a valid token, nothing is accepted. Tokens work once. */
export async function requireHuman(env: Env, token: string, ip: string) {
  const failed = new ApiError(403, 'The security check did not pass. Please try again.')
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('TURNSTILE_SECRET_KEY is not set: public forms are closed.')
    throw failed
  }
  if (!token) throw failed
  const response = await fetch(SITEVERIFY, {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
  })
  const result = (await response.json()) as { success?: boolean }
  if (!result.success) throw failed
}
