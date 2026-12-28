// Writes backend/.dev.vars with the keys of the local Supabase. Local development only.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const output = execFileSync('npx', ['supabase', 'status', '--workdir', 'database', '-o', 'env'], { cwd: root, encoding: 'utf8' })
const env = Object.fromEntries([...output.matchAll(/^(\w+)="?(.*?)"?$/gm)].map((m) => [m[1], m[2]]))

writeFileSync(
  new URL('../.dev.vars', import.meta.url),
  `SUPABASE_URL=${env.API_URL}
SUPABASE_PUBLISHABLE_KEY=${env.PUBLISHABLE_KEY}
SUPABASE_SECRET_KEY=${env.SECRET_KEY}
SITE_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
# Cloudflare's published test keys: always pass. Never use them in production.
TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
`,
  { mode: 0o600 },
)
console.log('Wrote backend/.dev.vars for the local Supabase.')
