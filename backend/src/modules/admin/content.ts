import { Hono } from 'hono'
import { z } from 'zod'
import { can, type Permission } from '../../../../shared/admin'
import type { Env } from '../../config/env'
import { requirePermission, type AuthEnv } from '../../middleware/auth'
import { ApiError, parseBody, unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import { audit, found, uuid } from './common'

const text = (max: number) => z.string().trim().max(max)
const required = (max: number, label: string) => text(max).min(1, `Enter ${label}.`)
const lines = z.array(required(300, 'a value in every line')).max(30)
const sort = z.number().int().min(0).max(10_000)

/** Only images uploaded through this site, so a link can never point elsewhere. */
const image = (env: Env) =>
  text(400).refine((v) => v === '' || v.startsWith(`${env.SUPABASE_URL}/storage/v1/object/public/site-images/`), 'Upload the image here.')

interface Resource {
  table: string
  columns: string
  schema: (env: Env) => z.ZodType<Record<string, unknown>>
  /** Services and industries are fixed pages: their text can be edited, not added or removed. */
  fixed?: boolean
}

const resources: Record<string, Resource> = {
  slides: {
    table: 'homepage_slides',
    columns: 'id, headline, description, art, sort, active',
    schema: () => z.object({ headline: required(120, 'a headline'), description: required(400, 'a description'), art: z.enum(['talent', 'team', 'career']), sort, active: z.boolean() }),
  },
  testimonials: {
    table: 'testimonials',
    columns: 'id, name, designation, company, body, approved, sort, is_demo',
    schema: () => z.object({ name: required(120, 'a name'), designation: required(120, 'a designation'), company: required(120, 'a company'), body: required(1000, 'the quote'), approved: z.boolean(), sort }),
  },
  logos: {
    table: 'client_logos',
    columns: 'id, name, image_url, approved, sort, is_demo',
    schema: (env) => z.object({ name: required(120, 'the client name'), image_url: image(env).transform((v) => v || null), approved: z.boolean(), sort }),
  },
  services: {
    table: 'services',
    columns: 'id, slug, title, description, body',
    fixed: true,
    schema: () =>
      z.object({
        title: required(80, 'a title'),
        description: required(300, 'a description'),
        body: z.object({
          intro: text(600),
          sections: z.array(z.object({ heading: required(120, 'each heading'), text: required(1000, 'each section text') })).max(12),
          benefits: lines,
          process: lines,
        }),
      }),
  },
  industries: {
    table: 'industries',
    columns: 'id, slug, name, overview, challenges, positions, solutions',
    fixed: true,
    schema: () => z.object({ name: required(80, 'a name'), overview: text(1000), challenges: lines, positions: lines, solutions: lines }),
  },
}

function resource(key: string) {
  if (!Object.hasOwn(resources, key)) throw new ApiError(404, 'Not found.')
  return resources[key]
}
function editable(key: string) {
  const r = resource(key)
  if (r.fixed) throw new ApiError(405, 'These pages are fixed; edit their text instead.')
  return r
}

export const contentAdminRoutes = new Hono<AuthEnv>()
  .use(requirePermission('content.manage'))
  .get('/:resource', async (c) => {
    const r = resource(c.req.param('resource'))
    return c.json({ items: unwrap(await c.get('db').from(r.table).select(r.columns).order('sort').order('created_at')) })
  })
  .post('/:resource', async (c) => {
    const key = c.req.param('resource')
    const r = editable(key)
    const row = await parseBody(c.req, r.schema(c.env))
    const saved = found(await c.get('db').from(r.table).insert(row).select('id').single())
    await audit(c, 'content.create', key, saved.id)
    return c.json({ id: saved.id }, 201)
  })
  .put('/:resource/:id', async (c) => {
    const key = c.req.param('resource')
    const r = resource(key)
    const id = uuid(c.req.param('id'))
    const row = await parseBody(c.req, r.schema(c.env))
    found(await c.get('db').from(r.table).update(row).eq('id', id).select('id').maybeSingle())
    await audit(c, 'content.edit', key, id)
    return c.json({ ok: true })
  })
  .delete('/:resource/:id', async (c) => {
    const key = c.req.param('resource')
    const r = editable(key)
    const id = uuid(c.req.param('id'))
    found(await c.get('db').from(r.table).delete().eq('id', id).select('id').maybeSingle())
    await audit(c, 'content.delete', key, id)
    return c.json({ ok: true })
  })

const link = text(300).refine((v) => v === '' || /^https:\/\/\S+$/.test(v), 'Links must start with https://')
const contactEmail = text(200).refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email address.')

/** Every editable setting, who may change it, and what it accepts. */
const settings: Record<string, { permission: Permission; schema: (env: Env) => z.ZodType }> = {}
const add = (key: string, permission: Permission, schema: z.ZodType | ((env: Env) => z.ZodType)) => {
  settings[key] = { permission, schema: typeof schema === 'function' ? schema : () => schema }
}
add('about', 'content.manage', z.object({
  intro: required(600, 'the introduction'), mission: required(600, 'the mission'), vision: required(600, 'the vision'), story: text(2000),
  values: z.array(required(60, 'each value')).max(12), valueDetails: z.record(z.string().max(60), text(400)), whyUs: lines, approach: lines,
}))
add('counters', 'content.manage', z.array(z.object({ label: required(60, 'each label'), value: z.number().int().min(0).max(10_000_000) })).max(6))
add('company_name', 'settings.manage', required(80, 'the company name'))
add('intro', 'settings.manage', text(300))
add('email', 'settings.manage', contactEmail)
add('phone', 'settings.manage', text(30))
add('address', 'settings.manage', text(300))
add('founded_year', 'settings.manage', z.number().int().min(1800).max(2100).nullable())
add('developer_credit', 'settings.manage', text(120))
add('social', 'settings.manage', z.object({ facebook: link, instagram: link, linkedin: link, whatsapp: link }).partial())
add('offices', 'settings.manage', z.array(z.object({ name: required(80, 'each office name'), address: required(300, 'each address'), phone: text(30).default(''), email: contactEmail.default(''), mapQuery: text(200).default('') })).max(20))
add('logo_url', 'settings.manage', image)
add('logo_dark_url', 'settings.manage', image)
add('resume_max_bytes', 'settings.manage', z.number().int().min(1_048_576).max(5_242_880))
add('retention_months', 'settings.manage', z.number().int().min(1).max(120))
add('is_demo', 'settings.manage', z.boolean())
add('ga_id', 'settings.manage', text(30).refine((v) => v === '' || /^G-[A-Z0-9]{4,20}$/.test(v), 'A Google Analytics ID looks like G-XXXXXXXXXX.'))
add('candidate_emails', 'settings.manage', z.boolean())

export const settingsRoutes = new Hono<AuthEnv>()
  .use(requirePermission('content.manage'))
  .get('/', async (c) => {
    const roles = c.get('staff').roles
    const rows = unwrap(await c.get('db').from('website_settings').select('key, value'))
    const visible = rows.filter((r) => settings[r.key] && can(roles, settings[r.key].permission))
    return c.json({ settings: Object.fromEntries(visible.map((r) => [r.key, r.value])) })
  })
  .put('/:key', async (c) => {
    const key = c.req.param('key')
    if (!Object.hasOwn(settings, key)) throw new ApiError(404, 'Not found.')
    const { permission, schema } = settings[key]
    if (!can(c.get('staff').roles, permission)) throw new ApiError(403, 'Your role does not allow this.')
    const { value } = await parseBody(c.req, z.object({ value: schema(c.env) }))
    // The column cannot be empty, so "no founded year" is kept as an empty string.
    const stored = value === null ? '' : value
    found(await c.get('db').from('website_settings').update({ value: stored }).eq('key', key).select('key').maybeSingle())
    await audit(c, 'settings.edit', 'setting', null, { key })
    return c.json({ ok: true })
  })

const imageTypes: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }

/** A one-time upload link for a public logo. The bucket enforces the type and size again. */
export const imageRoutes = new Hono<AuthEnv>().post('/', requirePermission('content.manage'), async (c) => {
  const { type, size } = await parseBody(c.req, z.object({ type: z.string(), size: z.number().int().positive() }))
  if (!imageTypes[type]) throw new ApiError(400, 'Upload a PNG, JPG or WebP image.')
  if (size > 1_048_576) throw new ApiError(400, 'The image must be 1 MB or smaller.')
  const path = `${crypto.randomUUID()}.${imageTypes[type]}`
  const bucket = adminClient(c.env).storage.from('site-images')
  const signed = unwrap(await bucket.createSignedUploadUrl(path))
  await audit(c, 'image.upload', 'image', null, { path })
  return c.json({ uploadUrl: signed.signedUrl, publicUrl: bucket.getPublicUrl(path).data.publicUrl }, 201)
})
