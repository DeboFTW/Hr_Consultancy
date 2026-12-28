import { Hono } from 'hono'
import { z } from 'zod'
import type { Env } from '../../config/env'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { clientIp, enforceLimit } from '../../middleware/security'
import { requireHuman } from '../../middleware/turnstile'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import { createUpload, uploadSchema, verifyUpload } from './service'

const uuid = (value: string) => {
  if (!z.uuid().safeParse(value).success) throw new ApiError(404, 'Not found.')
  return value
}

/** Public: used by the CV and job application forms. A new upload needs Turnstile. */
export const uploadRoutes = new Hono<{ Bindings: Env }>()
  .use(async (c, next) => {
    await enforceLimit(c.env.PUBLIC_LIMITER, `upload:${clientIp((n) => c.req.header(n))}`)
    await next()
  })
  .post('/resume', async (c) => {
    const schema = uploadSchema.extend({ turnstileToken: z.string().max(2048).default('') })
    const { turnstileToken, ...file } = await parseBody(c.req, schema)
    await requireHuman(c.env, turnstileToken, clientIp((n) => c.req.header(n)))
    return c.json(await createUpload(c.env, file), 201)
  })
  .post('/resume/:id/verify', async (c) => {
    await verifyUpload(c.env, uuid(c.req.param('id')))
    return c.json({ ok: true })
  })

/** Mounted behind requireStaff. A short-lived link, with every download logged. */
export const adminResumeRoutes = new Hono<AuthEnv>().get(
  '/:id/download',
  requirePermission('candidates.manage'),
  async (c) => {
    const id = uuid(c.req.param('id'))
    // Read as the staff member, so Row Level Security applies.
    const { data: resume, error } = await c.get('db').from('resumes').select('storage_path, original_name, verified_at').eq('id', id).maybeSingle()
    if (error) throw error
    if (!resume?.verified_at) throw new ApiError(404, 'Resume not found.')

    const admin = adminClient(c.env)
    // Log first: a download that cannot be recorded does not happen.
    unwrap(await admin.from('audit_log').insert({ actor_id: c.get('staff').id, action: 'resume.download', entity: 'resume', entity_id: id }).select('id'))
    const { signedUrl } = unwrap(await admin.storage.from('resumes').createSignedUrl(resume.storage_path, 60, { download: resume.original_name }))
    return c.json({ url: signedUrl })
  },
)
