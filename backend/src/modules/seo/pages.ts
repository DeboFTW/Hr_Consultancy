import { normalisePath, pageMeta, staticPages } from '../../../../shared/seo'
import type { Env } from '../../config/env'
import { unwrap } from '../../utils/errors'
import { publicClient } from '../../utils/supabase'
import { escapeHtml, injectHead, type Head } from './html'

const jobPath = /^\/jobs\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
const employment: Record<string, string> = { full_time: 'FULL_TIME', part_time: 'PART_TIME', contract: 'CONTRACTOR', internship: 'INTERN' }
const siteOrigin = (env: Env, request: Request) => (env.SITE_URL || new URL(request.url).origin).replace(/\/+$/, '')

async function siteSettings(env: Env) {
  const rows = unwrap(await publicClient(env).from('website_settings').select('key, value'))
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, any>
}

function organisation(s: Record<string, any>, name: string, origin: string) {
  const links = Object.entries((s.social ?? {}) as Record<string, string>).filter(([k, v]) => k !== 'whatsapp' && v)
  // Only what the company has actually filled in.
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url: `${origin}/`,
    ...(s.logo_url && { logo: s.logo_url }),
    ...(s.email && { email: s.email }),
    ...(s.phone && { telephone: s.phone }),
    ...(s.address && { address: s.address }),
    ...(typeof s.founded_year === 'number' && { foundingDate: String(s.founded_year) }),
    ...(links.length && { sameAs: links.map(([, v]) => v) }),
  }
}

const paragraphs = (text: string) =>
  text.split('\n').filter((l) => l.trim()).map((l) => `<p>${escapeHtml(l.trim())}</p>`).join('')

function jobPosting(job: any, siteName: string) {
  const salary = job.salary_min ?? job.salary_max
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [
      paragraphs(job.description),
      job.responsibilities && `<h3>Responsibilities</h3>${paragraphs(job.responsibilities)}`,
      job.requirements && `<h3>Requirements</h3>${paragraphs(job.requirements)}`,
    ].filter(Boolean).join(''),
    datePosted: job.published_at,
    ...(job.deadline && { validThrough: `${job.deadline}T23:59:59+05:30` }),
    employmentType: employment[job.employment_type],
    // "confidential" is the value Google documents for an unnamed employer.
    hiringOrganization: { '@type': 'Organization', name: job.confidential ? 'confidential' : (job.company_name ?? siteName) },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location, addressCountry: 'IN' } },
    ...(salary != null && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'INR',
        value: { '@type': 'QuantitativeValue', minValue: salary, maxValue: job.salary_max ?? salary, unitText: 'YEAR' },
      },
    }),
    directApply: true,
  }
}

/** The metadata for one address, and whether that address exists. */
async function describe(env: Env, path: string, origin: string): Promise<{ status: number; head: Head }> {
  const fallbackName = 'DB HR & Recruitment'
  const base = (siteName: string) => ({ url: `${origin}${path === '/' ? '/' : path}`, image: `${origin}/og.png`, siteName })
  const titled = (title: string, siteName: string) => (title ? `${title} | ${siteName}` : siteName)
  const admin = path === '/admin' || path.startsWith('/admin/')
  const job = jobPath.exec(path)
  const fixed = pageMeta(path)

  if (!fixed && !job) {
    const title = admin ? 'Staff' : 'Page not found'
    return {
      status: admin ? 200 : 404,
      head: { ...base(fallbackName), title: titled(title, fallbackName), description: staticPages['/'].description, noindex: true },
    }
  }

  let settings: Record<string, any> = {}
  let meta = fixed
  try {
    settings = await siteSettings(env)
    const name = settings.company_name || fallbackName
    const demo = settings.is_demo === true
    const db = publicClient(env)

    if (job) {
      const row = unwrap(await db.from('public_jobs').select('*').eq('id', job[1]))[0]
      if (!row) {
        return {
          status: 404,
          head: { ...base(name), title: titled('Job not open', name), description: 'This job is no longer open.', noindex: true },
        }
      }
      const hidden = demo || row.is_demo
      return {
        status: 200,
        head: {
          ...base(name),
          title: titled(row.title, name),
          description: `${row.title} in ${row.location}. ${row.description}`.slice(0, 160),
          noindex: hidden,
          jsonLd: hidden ? undefined : jobPosting(row, name),
        },
      }
    }

    // Industry and service wording can be edited by admins.
    const [, section, slug] = path.split('/')
    if (slug && section === 'industries') {
      const row = unwrap(await db.from('industries').select('name, overview').eq('slug', slug))[0]
      if (row?.overview) meta = { title: `${row.name} recruitment`, description: row.overview }
    }
    if (slug && section === 'services') {
      const row = unwrap(await db.from('services').select('title, description').eq('slug', slug))[0]
      if (row?.description) meta = { title: row.title, description: row.description }
    }
  } catch (error) {
    // The page must still load if the database is unreachable.
    console.error('Page metadata unavailable', error)
  }

  const name = settings.company_name || fallbackName
  const found = meta ?? { title: 'Job', description: staticPages['/'].description }
  return {
    status: 200,
    head: {
      ...base(name),
      title: titled(found.title, name),
      description: found.description,
      noindex: settings.is_demo === true,
      jsonLd: path === '/' && settings.is_demo !== true ? organisation(settings, name, origin) : undefined,
    },
  }
}

export async function renderPage(request: Request, env: Env) {
  const url = new URL(request.url)
  const path = normalisePath(url.pathname)
  // A fresh request: the visitor's cache headers belong to their page, not to index.html.
  const asset = await env.ASSETS!.fetch(new Request(new URL('/', url)))
  if (!asset.ok) return asset
  const { status, head } = await describe(env, path, siteOrigin(env, request))

  const headers = new Headers(asset.headers)
  headers.delete('content-length')
  headers.delete('etag')
  headers.set('content-type', 'text/html; charset=utf-8')
  headers.set('cache-control', 'public, max-age=0, must-revalidate')
  if (path === '/admin' || path.startsWith('/admin/')) headers.set('x-robots-tag', 'noindex')
  return new Response(request.method === 'HEAD' ? null : injectHead(await asset.text(), head), { status, headers })
}

export async function sitemap(request: Request, env: Env) {
  const origin = siteOrigin(env, request)
  const jobs = unwrap(
    await publicClient(env).from('public_jobs').select('id, published_at').eq('is_demo', false)
      .order('published_at', { ascending: false }).limit(1000),
  )
  const entry = (path: string, modified?: string) =>
    `  <url><loc>${escapeHtml(origin + path)}</loc>${modified ? `<lastmod>${modified.slice(0, 10)}</lastmod>` : ''}</url>`
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Object.keys(staticPages).map((p) => entry(p)),
    ...jobs.map((j) => entry(`/jobs/${j.id}`, j.published_at ?? undefined)),
    '</urlset>',
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' } })
}

export function robots(request: Request, env: Env) {
  // The public API stays open to crawlers: the pages need it to show their content.
  const body = `User-agent: *
Allow: /api/public/
Disallow: /api/
Disallow: /admin

Sitemap: ${siteOrigin(env, request)}/sitemap.xml
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
