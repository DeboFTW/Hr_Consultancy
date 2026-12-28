import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import worker from '../src/index'
import { admin, env, ok } from './helpers'

const tag = `zs${crypto.randomUUID().slice(0, 8)}`
const INDEX = '<!doctype html><html><head><title>Built</title>\n<meta name="description" content="built" />\n</head><body></body></html>'
const site = {
  ...env,
  SITE_URL: 'https://example.test',
  ASSETS: { fetch: async (request: Request) => new Response(new URL(request.url).pathname === '/' ? INDEX : 'file', { headers: { etag: 'x' } }) },
}
const get = (path: string) => worker.fetch(new Request(`https://example.test${path}`), site, undefined as never)
const ids: Record<string, string> = {}

beforeAll(async () => {
  const db = admin()
  ids.company = (await ok(db.from('companies').insert({ name: `Secret ${tag}` }).select('id').single())).id
  const add = async (name: string, values: object = {}) => {
    const row = { title: `${tag} ${name}`, location: 'Nagpur', employment_type: 'full_time', company_id: ids.company, status: 'published', ...values }
    ids[name] = (await ok(db.from('jobs').insert(row).select('id').single())).id
  }
  await add('open', { confidential: true, salary_min: 600000, description: 'Weld </script><script>alert(1)</script> $& things' })
  await add('draft', { status: 'draft' })
  await add('demo', { is_demo: true })
})

afterAll(async () => {
  await admin().from('jobs').delete().in('id', [ids.open, ids.draft, ids.demo])
  await admin().from('companies').delete().eq('id', ids.company)
})

// The local seed labels the whole site as demo data, which hides it from search engines.
async function asRealSite<T>(work: () => Promise<T>) {
  const set = (value: boolean) => ok(admin().from('website_settings').update({ value }).eq('key', 'is_demo').select('key'))
  const row = await ok(admin().from('website_settings').select('value').eq('key', 'is_demo').single())
  await set(false)
  try {
    return await work()
  } finally {
    await set(row.value as boolean)
  }
}

const jsonLd = (html: string) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1])

describe('page metadata', () => {
  it('gives each page its own title, description and canonical address', async () => {
    const res = await get('/services/bulk-hiring/?utm=1')
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(res.headers.get('etag')).toBeNull()
    expect(html).toMatch(/<title>Bulk Hiring \| [^<]+<\/title>/)
    expect(html).toContain('<link rel="canonical" href="https://example.test/services/bulk-hiring" />')
    expect(html).toContain('property="og:image" content="https://example.test/og.png"')
    expect(html.match(/name="description"/g)).toHaveLength(1)
  })

  it('answers 404 for addresses that do not exist and hides the staff area', async () => {
    expect((await get('/nothing')).status).toBe(404)
    expect((await get('/industries/nope')).status).toBe(404)
    const staff = await get('/admin/login')
    expect(staff.status).toBe(200)
    expect(staff.headers.get('x-robots-tag')).toBe('noindex')
    expect(await staff.text()).toContain('content="noindex"')
  })

  it('describes the company on the home page, unless the site is demo data', async () => {
    await asRealSite(async () => {
      expect(jsonLd(await (await get('/')).text())['@type']).toBe('Organization')
    })
  })

  it('adds JobPosting data without naming a confidential employer or breaking out of the script', async () => {
    await asRealSite(async () => {
      const html = await (await get(`/jobs/${ids.open}`)).text()
      expect(html).not.toContain(`Secret ${tag}`)
      expect(html).not.toContain('<script>alert')
      const job = jsonLd(html)
      expect(job).toMatchObject({
        '@type': 'JobPosting', title: `${tag} open`, employmentType: 'FULL_TIME',
        hiringOrganization: { name: 'confidential' },
        baseSalary: { currency: 'INR', value: { minValue: 600000, unitText: 'YEAR' } },
      })
      expect((await get(`/jobs/${ids.draft}`)).status).toBe(404)
      const demo = await (await get(`/jobs/${ids.demo}`)).text()
      expect(demo).toContain('content="noindex"')
      expect(demo).not.toContain('ld+json')
    })
  })

  it('lists published jobs in the sitemap and serves robots.txt', async () => {
    const map = await (await get('/sitemap.xml')).text()
    expect(map).toContain(`<loc>https://example.test/jobs/${ids.open}</loc>`)
    expect(map).toContain('<loc>https://example.test/industries/cement</loc>')
    expect(map).not.toContain(ids.draft)
    expect(map).not.toContain(ids.demo)
    expect(map).not.toContain('/admin')
    const robots = await (await get('/robots.txt')).text()
    expect(robots).toContain('Disallow: /admin')
    expect(robots).toContain('Sitemap: https://example.test/sitemap.xml')
  })

  it('passes files through and still routes the API', async () => {
    expect(await (await get('/favicon.svg')).text()).toBe('file')
    expect(await (await get('/api/health')).json()).toEqual({ ok: true })
  })
})
