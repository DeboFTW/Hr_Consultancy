import { Hono } from 'hono'
import type { Env } from '../../config/env'
import { unwrap } from '../../utils/errors'
import { publicClient } from '../../utils/supabase'
import { toPublicJob } from './format'

export const contentRoutes = new Hono<{ Bindings: Env }>()
  // Full page text for one industry or service (edited by admins in Phase 5).
  .get('/industries/:slug', async (c) => {
    const row = unwrap(
      await publicClient(c.env).from('industries').select('name, overview, challenges, positions, solutions')
        .eq('slug', c.req.param('slug')).limit(1),
    )[0]
    if (!row) return c.json({ error: 'Not found.' }, 404)
    c.header('Cache-Control', 'public, max-age=60')
    return c.json(row)
  })
  .get('/services/:slug', async (c) => {
    const row = unwrap(await publicClient(c.env).from('services').select('title, body').eq('slug', c.req.param('slug')).limit(1))[0]
    if (!row) return c.json({ error: 'Not found.' }, 404)
    c.header('Cache-Control', 'public, max-age=60')
    return c.json(row)
  })
  .get('/home', async (c) => {
  // The visitor client: Row Level Security decides what is public.
  const db = publicClient(c.env)
  const [settings, slides, services, industries, testimonials, logos, jobs] = await Promise.all([
    db.from('website_settings').select('key, value'),
    db.from('homepage_slides').select('headline, description, art').order('sort'),
    db.from('services').select('slug, title, description').order('sort'),
    db.from('industries').select('slug, name').order('sort'),
    db.from('testimonials').select('name, designation, company, body, is_demo').order('sort').limit(12),
    db.from('client_logos').select('name, image_url, is_demo').order('sort').limit(40),
    db.from('public_jobs').select('*').order('published_at', { ascending: false }).limit(3),
  ])

  const s = Object.fromEntries(unwrap(settings).map((r) => [r.key, r.value]))
  const testimonialRows = unwrap(testimonials)
  const logoRows = unwrap(logos)
  const jobRows = unwrap(jobs)

  c.header('Cache-Control', 'public, max-age=60')
  return c.json({
    isDemo: s.is_demo === true || [...testimonialRows, ...logoRows, ...jobRows].some((r) => r.is_demo),
    settings: {
      companyName: s.company_name,
      intro: s.intro,
      email: s.email,
      phone: s.phone,
      address: s.address,
      foundedYear: typeof s.founded_year === 'number' ? s.founded_year : null,
      social: s.social,
      developerCredit: s.developer_credit,
      logoUrl: s.logo_url,
      logoDarkUrl: s.logo_dark_url,
    },
    about: s.about,
    offices: s.offices,
    turnstileSiteKey: c.env.TURNSTILE_SITE_KEY ?? '',
    analyticsId: typeof s.ga_id === 'string' ? s.ga_id : '',
    resumeMaxBytes: s.resume_max_bytes,
    slides: unwrap(slides),
    services: unwrap(services),
    industries: unwrap(industries),
    counters: s.counters,
    testimonials: testimonialRows.map(({ name, designation, company, body }) => ({ name, designation, company, text: body })),
    clientLogos: logoRows.map((l) => ({ name: l.name, imageUrl: l.image_url ?? undefined })),
    jobs: jobRows.map(toPublicJob),
  })
})
