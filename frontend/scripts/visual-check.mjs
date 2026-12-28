// Screenshots the site at four widths and fails on overflow, console errors or axe violations.
// Uses the installed Google Chrome. Output: ../screenshots/
import { AxeBuilder } from '@axe-core/playwright'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { build, preview } from 'vite'

process.env.VITE_SHOW_DEMO = 'true'
await build({ logLevel: 'error', build: { outDir: 'dist-visual' } })
const server = await preview({ build: { outDir: 'dist-visual' }, preview: { port: 4317 } })
const base = server.resolvedUrls.local[0]
const out = '../screenshots'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const problems = []

for (const [name, width, height] of [['mobile', 375, 812], ['tablet', 768, 1024], ['laptop', 1024, 768], ['desktop', 1440, 900]]) {
  // Reduced motion keeps screenshots stable and reveals all content.
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  // There is no API behind the preview server, so the job pages get fixed demo answers.
  const job = (n) => ({ id: `demo-${n}`, title: `Production Engineer (Demo ${n})`, location: 'Pune', experience: '3-5 years', type: 'Full time', salary: '₹6-8 LPA', company: n % 2 ? 'Demo Company' : 'Confidential', industry: 'Manufacturing', isDemo: true })
  await page.route('**/api/public/jobs**', (route) => {
    const path = new URL(route.request().url()).pathname
    route.fulfill({
      json: path.endsWith('/jobs')
        ? { jobs: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(job), total: 12, page: 1, perPage: 9 }
        : { ...job(1), description: 'Demo job for design checks.', responsibilities: 'Plan the daily work\nKeep clear records', requirements: 'Relevant qualification', skills: ['Lean', 'Production planning'], deadline: '2030-01-31' },
    })
  })
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: console: ${m.text()}`))
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`))

  for (const [slug, path] of [
    ['home', ''], ['404', 'missing'], ['about', 'about'], ['services', 'services'], ['service', 'services/executive-search'],
    ['industries', 'industries'], ['industry', 'industries/pharma-healthcare'], ['contact', 'contact'],
    ['jobs', 'jobs'], ['job', 'jobs/demo'], ['hire', 'hire-talent'], ['cv', 'submit-cv'], ['privacy', 'privacy-policy'], ['terms', 'terms'],
  ]) {
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.getByRole('heading', { level: 1 }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${out}/${name}-${slug}.png`, fullPage: true })
    await page.screenshot({ path: `${out}/${name}-${slug}-fold.png` })

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 0) problems.push(`${name}/${slug}: horizontal overflow ${overflow}px`)
    const { violations } = await new AxeBuilder({ page }).analyze()
    for (const v of violations) {
      problems.push(`${name}/${slug}: axe ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(' ')}`)
    }
  }

  await page.goto(base, { waitUntil: 'networkidle' })
  if (width < 1024) await page.getByRole('button', { name: 'Open menu' }).click()
  else await page.getByRole('button', { name: 'Services' }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${out}/${name}-menu.png` })
  await context.close()
}

await browser.close()
await server.close()
console.log(problems.length ? problems.join('\n') : 'No overflow, console errors or axe violations.')
process.exit(problems.length ? 1 : 0)
