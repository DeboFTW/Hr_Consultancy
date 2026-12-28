// End to end, in the real Workers runtime against the local Supabase, using Google Chrome.
// Needs "npm run db:start" first (with seed data). Screenshots: ../screenshots/e2e-*.png
import { AxeBuilder } from '@axe-core/playwright'
import { createClient } from '@supabase/supabase-js'
import { execFileSync, spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const base = 'http://localhost:8787'
const run = (args, env = {}) => execFileSync('npm', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })

run(['run', 'local-env'])
const vars = Object.fromEntries(
  readFileSync(`${root}/backend/.dev.vars`, 'utf8').trim().split('\n').map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
)
run(['run', 'build'], { CSP_UPLOAD_ORIGIN: vars.SUPABASE_URL, VITE_SHOW_DEMO: '' })
mkdirSync(`${root}/screenshots`, { recursive: true })

const worker = spawn(`${root}/node_modules/.bin/wrangler`, ['dev', '--port', '8787', '--test-scheduled', '--var', `SITE_URL:${base}`], {
  cwd: `${root}/backend`,
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  detached: true,
})
let log = ''
worker.stdout.on('data', (d) => (log += d))
worker.stderr.on('data', (d) => (log += d))
const stop = () => {
  try {
    process.kill(-worker.pid)
  } catch {}
}
process.on('exit', stop)

for (let i = 0; ; i++) {
  if ((await fetch(`${base}/api/health`).then((r) => r.ok, () => false))) break
  assert(i < 120, `Worker did not start:\n${log}`)
  await new Promise((r) => setTimeout(r, 500))
}

const db = createClient(vars.SUPABASE_URL, vars.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const email = `e2e-${Date.now()}@test.local`
const jobTitle = `E2E Fitter ${Date.now()}`
const output = run(['run', 'create-admin', '-w', 'backend', '--', '--email', email, '--name', 'E2E Admin'], {
  SUPABASE_URL: vars.SUPABASE_URL,
  SUPABASE_SECRET_KEY: vars.SUPABASE_SECRET_KEY,
})
const password = /Temporary password: (\S+)/.exec(output)[1]
const step = (name) => console.log(`✓ ${name}`)
step('first Super Admin created by script')

const browser = await chromium.launch({ channel: 'chrome' })
const problems = []
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.on('pageerror', (e) => problems.push(e.message))
  // A 401 from the session check or a wrong password is expected and logged by Chrome.
  page.on('console', (m) => m.type() === 'error' && !/status of 401/.test(m.text()) && problems.push(m.text()))
  const audit = async (name) => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    assert.deepEqual(violations.map((v) => `${v.id} ${v.nodes[0].target}`), [], `accessibility: ${name}`)
    for (const [size, width, height] of [['mobile', 375, 812], ['desktop', 1280, 800]]) {
      await page.setViewportSize({ width, height })
      assert((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `overflow: ${name} ${size}`)
      await page.screenshot({ path: `${root}/screenshots/e2e-${name}-${size}.png`, fullPage: name.startsWith('admin') })
    }
  }

  const home = await page.goto(base, { waitUntil: 'networkidle' })
  assert.match(home.headers()['content-security-policy'], /default-src 'self'/)
  await page.getByRole('heading', { name: 'Production Engineer (Demo)' }).waitFor()
  await page.getByText('Established in 2000').waitFor()
  step('homepage shows database content under the security policy')

  // Crawlers and link previews read these without running JavaScript.
  const served = async (path) => {
    const response = await fetch(`${base}${path}`)
    return { status: response.status, headers: response.headers, body: await response.text() }
  }
  const about = await served('/about')
  assert.match(about.body, /<title>About \| /)
  assert.match(about.body, /rel="canonical" href="http:\/\/localhost:8787\/about"/)
  for (const header of ['content-security-policy', 'x-frame-options', 'x-content-type-options']) {
    assert(about.headers.get(header), `page lost the ${header} header`)
  }
  assert.equal((await served('/no-such-page')).status, 404)
  assert.equal((await served('/admin')).headers.get('x-robots-tag'), 'noindex')
  assert.match((await served('/sitemap.xml')).body, /\/industries\/cement</)
  assert.match((await served('/robots.txt')).body, /Sitemap: /)
  assert.equal((await served('/og.png')).headers.get('content-type'), 'image/png')
  step('page metadata, 404s, sitemap, robots.txt and security headers')

  await db.from('website_settings').update({ value: 'G-E2E0000' }).eq('key', 'ga_id').throwOnError()
  try {
    const visitor = await browser.newPage()
    visitor.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
    const requested = []
    await visitor.route(/google(tagmanager|-analytics)\.com/, (route) => {
      requested.push(route.request().url())
      return route.fulfill({ contentType: 'text/javascript', body: '' })
    })
    await visitor.goto(`${base}/about`)
    await visitor.getByText('May we use analytics cookies?').waitFor()
    assert.deepEqual(requested, [], 'Google was contacted before consent')
    const loaded = visitor.waitForRequest(/gtag\/js\?id=G-E2E0000/)
    await visitor.getByRole('button', { name: 'Allow' }).click()
    await loaded
    await visitor.close()
  } finally {
    await db.from('website_settings').update({ value: '' }).eq('key', 'ga_id').throwOnError()
  }
  step('analytics loads only after consent')

  const human = () => page.waitForFunction(() => document.querySelector('[name="cf-turnstile-response"]')?.value)
  const fill = async (fields) => {
    for (const [label, value] of Object.entries(fields)) await page.getByLabel(label, { exact: true }).fill(value)
  }
  const sent = async () => (await page.locator('strong.font-mono').textContent()).trim()
  const refused = async () => {
    // Without a token the server must refuse, whatever the page does.
    const status = await page.evaluate(async () =>
      (await fetch('/api/uploads/resume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: 'x.pdf', size: 10, type: 'application/pdf' }) })).status)
    assert.equal(status, 403)
  }

  await page.goto(`${base}/contact`)
  await page.getByRole('heading', { name: 'Head office (demo)' }).waitFor()
  await human()
  await audit('contact')
  await page.locator('iframe[title^="Map"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(3000)
  assert(page.frames().some((f) => /^https:\/\/www\.google\.[a-z.]+\/maps/.test(f.url())), 'map did not load')
  await page.screenshot({ path: `${root}/screenshots/e2e-contact-map.png` })
  await fill({ Name: 'E2E Person', Phone: '+91 90000 00000', Email: email, Subject: 'E2E contact', Message: 'This is an end to end test message.' })
  await page.getByRole('button', { name: 'Send message' }).click()
  assert.match(await sent(), /^ENQ-/)
  step('contact form, offices and map')

  await page.goto(`${base}/services/executive-search`)
  await human()
  await fill({ Name: 'E2E Person', Email: email, Subject: 'E2E consultation', Message: 'This is an end to end test request.' })
  await page.getByRole('button', { name: 'Request consultation' }).click()
  await page.locator('strong.font-mono').waitFor()
  step('consultation form on a service page')

  await page.goto(`${base}/industries/pharma-healthcare`)
  await page.getByRole('link', { name: 'Send a hiring enquiry' }).click()
  await page.getByRole('heading', { name: 'Hire Talent' }).waitFor()
  assert.equal(await page.getByLabel('Industry').inputValue(), 'Pharma and Healthcare')
  await human()
  await audit('hire-talent')
  await fill({
    'Company name': 'E2E Company', 'Contact person': 'E2E Person', Designation: 'HR Manager', 'Work email': email,
    Phone: '+91 90000 00000', 'Job location': 'Kolkata', 'Number of positions': '3', 'Roles needed': 'Production chemists',
  })
  await page.getByLabel('Experience level').selectOption({ index: 1 })
  await page.getByLabel('Timeline').selectOption({ index: 1 })
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  assert.match(await sent(), /^ENQ-/)
  step('employer enquiry, industry carried over from the industry page')

  await page.goto(`${base}/submit-cv`)
  await refused()
  problems.splice(0, problems.length, ...problems.filter((p) => !/status of 403/.test(p)))
  await human()
  await audit('submit-cv')
  await fill({
    'Full name': 'E2E Candidate', Email: email, Mobile: '+91 90000 00000', Location: 'Pune',
    'Total experience in years': '4.5', Institute: 'E2E Institute', Skills: 'testing, reporting',
  })
  await page.getByLabel('Highest qualification').selectOption({ index: 1 })
  await page.getByLabel('Industry or function').selectOption('Information Technology')
  await page.getByLabel('Resume').setInputFiles({ name: 'e2e.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 e2e') })
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Submit CV' }).last().click()
  assert.match(await sent(), /^CV-/)
  await audit('cv-received')
  const { data: candidate } = await db.from('candidates').select('id, resumes(storage_path), consent_records(consent_version)').eq('email', email).single()
  assert.equal(candidate.resumes.length, 1)
  assert.equal(candidate.consent_records.length, 1)
  step('CV with resume upload is stored with its consent record')

  await page.goto(`${base}/jobs`)
  await page.getByRole('heading', { name: '10 openings, newest first' }).waitFor()
  await audit('jobs')
  await page.setViewportSize({ width: 375, height: 812 })
  assert.equal(await page.getByLabel('Industry').isVisible(), false)
  await page.getByRole('button', { name: 'More filters' }).click()
  assert.equal(await page.getByLabel('Industry').isVisible(), true)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByRole('link', { name: 'Next' }).click()
  await page.getByText('Page 2 of 2').waitFor()
  await page.getByLabel('Keyword').fill('engineer')
  await page.getByLabel('Industry').selectOption('manufacturing')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('heading', { name: '1 opening, newest first' }).waitFor()
  assert.match(page.url(), /\/jobs\?q=engineer&industry=manufacturing$/)
  await page.reload()
  assert.equal(await page.getByLabel('Keyword').inputValue(), 'engineer')
  await page.getByRole('link', { name: /View Details/ }).click()
  await page.getByRole('heading', { level: 1, name: 'Production Engineer (Demo)' }).waitFor()
  step('job search: paging, filters kept in the URL, details')

  const apply = async () => {
    await page.getByRole('link', { name: 'Apply Now' }).click()
    await human()
    await fill({ Name: 'E2E Candidate', Email: email, Mobile: '+91 90000 00000', Location: 'Pune', 'Total experience in years': '4' })
    await page.getByLabel('Resume').setInputFiles({ name: 'e2e.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 e2e') })
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Send application' }).click()
  }
  await audit('job-details')
  await apply()
  assert.match(await sent(), /^APP-/)
  await page.reload()
  await apply()
  await page.getByRole('alert').getByText('already been received').waitFor()
  problems.splice(0, problems.length, ...problems.filter((p) => !/status of 409/.test(p)))
  const { data: applied } = await db.from('job_applications').select('status').eq('email_normalised', email)
  assert.deepEqual(applied, [{ status: 'received' }])
  step('application with resume is stored once; a second one is politely refused')

  await page.goto(`${base}/admin`)
  await page.getByRole('heading', { name: 'Staff sign in' }).waitFor()
  await audit('login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('wrong-password-1')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('alert').getByText('Wrong email or password.').waitFor()
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { level: 1, name: 'Overview' }).waitFor()
  await page.reload()
  await page.getByText('Super Admin').waitFor()
  assert.equal(await page.evaluate(() => document.cookie), '', 'session cookies must be HTTP-only')
  await audit('dashboard')
  step('staff sign in, session survives reload, cookies hidden from scripts')

  const nav = (name) => page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name, exact: true }).click()
  const heading = (name) => page.getByRole('heading', { level: 1, name }).waitFor()
  const saved = () => page.getByRole('status').getByText('Saved.').waitFor()
  page.on('dialog', (dialog) => dialog.accept())

  await page.setViewportSize({ width: 375, height: 812 })
  assert.equal(await page.getByRole('navigation', { name: 'Admin' }).isVisible(), false)
  await page.getByRole('button', { name: 'Menu' }).click()
  await nav('Candidates')
  await page.getByRole('navigation', { name: 'Admin' }).waitFor({ state: 'hidden' })
  assert.equal(await page.getByLabel('Skill').isVisible(), false)
  await page.getByRole('button', { name: 'Filters' }).click()
  assert.equal(await page.getByLabel('Skill').isVisible(), true)
  await page.setViewportSize({ width: 1280, height: 800 })
  step('on a phone the admin menu and filters open on request')

  await nav('Jobs')
  await page.getByRole('link', { name: 'New job' }).click()
  await heading('New job')
  await fill({ 'Job title': jobTitle, Location: 'Pune', Description: 'Created by the end to end test.', Company: 'E2E Company Ltd' })
  await audit('admin-job-new')
  await page.getByRole('button', { name: 'Save as draft' }).click()
  await heading('Edit job')
  await page.getByRole('button', { name: 'Publish' }).click()
  await page.getByRole('button', { name: 'Close', exact: true }).waitFor()
  await nav('Jobs')
  await page.getByRole('table', { name: 'Jobs' }).waitFor()
  await audit('admin-jobs')
  step('admin creates and publishes a job')

  await nav('Applications')
  await page.getByLabel('Candidate name, email or mobile').fill(email)
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('table', { name: 'Applications' }).getByRole('link', { name: 'E2E Candidate' }).click()
  await page.getByLabel('Application status').selectOption('shortlisted')
  await page.getByRole('list', { name: 'Status history' }).getByText('Shortlisted').waitFor()
  await page.getByLabel('New note').fill('Spoke on the phone.')
  await page.getByRole('button', { name: 'Add note' }).click()
  await page.getByText('Spoke on the phone.').waitFor()
  await fill({ Date: '2027-03-01', Time: '10:30', Interviewer: 'A Manager', 'Location or link': 'Head office' })
  await page.getByRole('button', { name: 'Schedule' }).click()
  await page.getByText(/1 Mar 2027.*10:30/).waitFor()
  await audit('admin-application')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download resume' }).click()
  assert.equal((await download).suggestedFilename(), 'e2e.pdf')
  step('status, note, interview and resume download on an application')

  await nav('Candidates')
  await page.getByLabel('Name, email or mobile').fill(email)
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByText('2 total').waitFor()
  await audit('admin-candidates')
  await page.getByRole('table', { name: 'Candidates' }).getByRole('link', { name: 'E2E Candidate' }).first().click()
  await page.getByRole('button', { name: 'Merge into this record' }).click()
  await page.getByRole('heading', { name: 'Possible duplicates' }).waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Edit', exact: true }).click()
  await page.getByLabel('Location', { exact: true }).fill('Nagpur')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('definition').getByText('Nagpur').waitFor()
  await audit('admin-candidate')
  step('duplicate records merged and a candidate edited')

  await nav('Enquiries')
  await page.getByLabel('Type').selectOption('employer')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('table', { name: 'Enquiries' }).getByRole('link', { name: 'E2E Person' }).first().click()
  await page.getByLabel('Status').selectOption('contacted')
  await page.getByRole('main').getByText('E2E Company').waitFor()
  await audit('admin-enquiry')
  step('enquiry opened and marked contacted')

  await nav('Content')
  await page.getByRole('link', { name: 'Testimonials' }).click()
  await page.getByRole('button', { name: 'New', exact: true }).click()
  await fill({ Name: 'E2E Quote', Designation: 'Manager', Quote: 'A test quote.' })
  await page.getByLabel('Company', { exact: true }).fill('E2E Company')
  await audit('admin-content')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: 'Delete E2E Quote' }).click()
  await page.getByRole('button', { name: 'Delete E2E Quote' }).waitFor({ state: 'detached' })
  await page.getByRole('link', { name: 'About page' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await saved()
  step('content created, deleted and saved')

  for (const [name, title, shot] of [['Overview', 'Overview', 'admin-overview'], ['Settings', 'Settings', 'admin-settings'], ['Users', 'Users', 'admin-users'], ['Audit log', 'Audit log', 'admin-audit']]) {
    await nav(name)
    await heading(title)
    await page.locator('main [role="status"]').first().waitFor({ state: 'detached' })
    await audit(shot)
  }
  step('overview, settings, users and audit log')

  await nav('Users')
  await page.getByRole('button', { name: 'New user' }).click()
  await fill({ 'Full name': 'E2E Recruiter', Email: `r-${email}` })
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByText(`Temporary password for r-${email}`).waitFor()
  step('new staff account with a one-time password')


  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.getByRole('heading', { name: 'Staff sign in' }).waitFor()
  await page.goto(`${base}/admin`)
  await page.getByRole('heading', { name: 'Staff sign in' }).waitFor()
  step('sign out ends the session')

  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.getByRole('heading', { name: 'Reset your password' }).waitFor()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await page.getByRole('status').waitFor()
  const mail = 'http://127.0.0.1:54324/api/v1'
  let id
  for (let i = 0; i < 40 && !id; i++) {
    await page.waitForTimeout(250)
    id = (await (await fetch(`${mail}/search?query=${encodeURIComponent(`to:${email}`)}`)).json()).messages[0]?.ID
  }
  const { HTML } = await (await fetch(`${mail}/message/${id}`)).json()
  await page.goto(/href="([^"]+)"/.exec(HTML)[1].replace(/&amp;/g, '&'))
  await page.getByRole('heading', { name: 'Choose a new password' }).waitFor()
  await page.waitForFunction(() => !location.hash)
  await page.getByLabel('New password', { exact: true }).fill('E2e-new-password-1')
  await page.getByLabel('Repeat new password').fill('E2e-new-password-1')
  await page.getByRole('button', { name: 'Save password' }).click()
  await page.getByRole('status').getByText('Your password has been changed').waitFor()
  await page.getByRole('link', { name: 'Sign in' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('E2e-new-password-1')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { level: 1, name: 'Overview' }).waitFor()
  step('password reset by email')

  assert.equal((await fetch(`${base}/cdn-cgi/handler/scheduled`)).status, 200)
  for (let i = 0; !log.includes('Maintenance:'); i++) {
    assert(i < 40, `cron did not run:\n${log}`)
    await page.waitForTimeout(250)
  }
  step('daily maintenance runs in the Workers runtime')

  assert.deepEqual(problems, [], 'browser errors')
  step('no unexpected browser errors')

} catch (error) {
  const [page] = browser.contexts()[0].pages()
  console.log('Failed at', page.url(), problems)
  console.log(log.split('\n').filter((l) => /error|fail| 5\d\d /i.test(l)).slice(-15).join('\n'))
  await page.screenshot({ path: `${root}/screenshots/e2e-failure.png` })
  throw error
} finally {
  // Remove what this run created.
  const { data: created } = await db.from('candidates').select('resumes(storage_path)').eq('email', email)
  const paths = (created ?? []).flatMap((c) => c.resumes.map((r) => r.storage_path))
  if (paths.length) await db.storage.from('resumes').remove(paths)
  for (const table of ['candidates', 'enquiries', 'consultation_requests']) await db.from(table).delete().eq('email', email)
  await db.from('jobs').delete().eq('title', jobTitle)
  await db.from('companies').delete().eq('name', 'E2E Company Ltd')
  await db.from('testimonials').delete().eq('name', 'E2E Quote')
  const recruiter = (await db.from('profiles').select('id').eq('email', `r-${email}`).maybeSingle()).data
  if (recruiter) await db.auth.admin.deleteUser(recruiter.id)
  const { data } = await db.from('profiles').select('id').eq('email', email).maybeSingle()
  if (data) await db.auth.admin.deleteUser(data.id)
  await browser.close()
  stop()
}
process.exit(0)
