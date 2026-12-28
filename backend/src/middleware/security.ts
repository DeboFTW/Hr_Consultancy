import type { MiddlewareHandler } from 'hono'
import type { Env, RateLimiter } from '../config/env'
import { ApiError } from '../utils/errors'

/** CSRF protection: changes must come from this site. Cookies are also SameSite=Strict. */
export const sameOrigin: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method)) {
    const origin = c.req.header('origin')
    const allowed = [new URL(c.req.url).origin, ...(c.env.ALLOWED_ORIGINS?.split(',') ?? [])]
    if (!origin || !allowed.includes(origin)) throw new ApiError(403, 'This request was blocked.')
  }
  await next()
}

export const clientIp = (header: (name: string) => string | undefined) => header('cf-connecting-ip') ?? 'local'

export async function enforceLimit(limiter: RateLimiter, key: string) {
  const { success } = await limiter.limit({ key })
  if (!success) throw new ApiError(429, 'Too many attempts. Please wait a minute and try again.')
}
