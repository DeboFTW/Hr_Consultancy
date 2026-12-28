import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { HTTPException } from 'hono/http-exception'
import { secureHeaders } from 'hono/secure-headers'
import type { Env } from './config/env'
import { sameOrigin } from './middleware/security'
import { adminRoutes } from './modules/admin'
import { authRoutes } from './modules/auth/routes'
import { contentRoutes } from './modules/content/routes'
import { jobRoutes } from './modules/jobs/routes'
import { runMaintenance } from './modules/maintenance/cron'
import { handleSite } from './modules/seo/handle'
import { submissionRoutes } from './modules/submissions/routes'
import { uploadRoutes } from './modules/resumes/routes'

export const app = new Hono<{ Bindings: Env }>().basePath('/api')

app.use(secureHeaders({ contentSecurityPolicy: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }))
app.use(async (c, next) => {
  c.header('Cache-Control', 'no-store') // routes serving public content override this
  await next()
})
app.use(bodyLimit({ maxSize: 32 * 1024, onError: (c) => c.json({ error: 'The request is too large.' }, 413) }))
app.use(sameOrigin)

app.get('/health', (c) => c.json({ ok: true }))
app.route('/public', contentRoutes)
app.route('/public', jobRoutes)
app.route('/auth', authRoutes)
app.route('/uploads', uploadRoutes)
app.route('/forms', submissionRoutes)
app.route('/admin', adminRoutes)

app.notFound((c) => c.json({ error: 'Not found.' }, 404))
app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status)
  console.error(c.req.method, c.req.path, err)
  return c.json({ error: 'Something went wrong. Please try again.' }, 500)
})

export default {
  fetch(request: Request, env: Env, ctx: Parameters<typeof app.fetch>[2]) {
    const { pathname } = new URL(request.url)
    return pathname === '/api' || pathname.startsWith('/api/') ? app.fetch(request, env, ctx) : handleSite(request, env)
  },
  scheduled(_event: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    ctx.waitUntil(runMaintenance(env))
  },
}
