import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import type { TestProject } from 'vitest/node'

export interface LocalStack {
  url: string
  publishableKey: string
  secretKey: string
  mailUrl: string
}

declare module 'vitest' {
  export interface ProvidedContext {
    stack: LocalStack
  }
}

export default function setup(project: TestProject) {
  const root = fileURLToPath(new URL('../..', import.meta.url))
  let output: string
  try {
    output = execFileSync('npx', ['supabase', 'status', '--workdir', 'database', '-o', 'env'], { cwd: root, encoding: 'utf8' })
  } catch {
    throw new Error('Local Supabase is not running. Start it with "npm run db:start".')
  }
  const env = Object.fromEntries([...output.matchAll(/^(\w+)="?(.*?)"?$/gm)].map((m) => [m[1], m[2]]))
  project.provide('stack', {
    url: env.API_URL,
    publishableKey: env.PUBLISHABLE_KEY,
    secretKey: env.SECRET_KEY,
    mailUrl: env.MAILPIT_URL ?? env.INBUCKET_URL,
  })
}
