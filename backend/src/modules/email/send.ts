import type { Context } from 'hono'
import type { Env } from '../../config/env'
import { unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import type { Message } from './templates'

export const RESEND = 'https://api.resend.com/emails'

/** Never throws: a submission is already saved, and a failed email must not look like a failed form. */
async function send(env: Env, to: string, message: Message) {
  if (!env.RESEND_API_KEY) return console.log(`Email not sent (no RESEND_API_KEY): ${message.subject.split(':')[0]}`)
  const response = await fetch(RESEND, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM || 'onboarding@resend.dev', to: [to], ...message }),
    signal: AbortSignal.timeout(8000),
  })
  // Logs keep the reason, never the recipient or the content.
  if (!response.ok) console.error(`Email failed: Resend answered ${response.status}`)
}

async function setting(env: Env, key: string) {
  return unwrap(await adminClient(env).from('website_settings').select('value').eq('key', key))[0]?.value as unknown
}

/** Runs after the response where the platform allows it, and swallows every failure. */
async function later(c: Context<any>, work: () => Promise<unknown>) {
  const task = work().catch((error) => console.error('Email failed:', error instanceof Error ? error.message : error))
  try {
    c.executionCtx.waitUntil(task)
  } catch {
    await task // no execution context, as in tests
  }
}

export const dashboardUrl = (env: Env, page: string) => `${env.SITE_URL.replace(/\/+$/, '')}/admin/${page}`

/** An alert to the company. */
export const alertStaff = (c: Context<any>, message: () => Message | Promise<Message>) =>
  later(c, async () => {
    const env = c.env as Env
    if (env.ADMIN_ALERT_EMAIL) await send(env, env.ADMIN_ALERT_EMAIL, await message())
  })

/** A message to a candidate. Off until a sending domain is verified and the setting is turned on. */
export const mailCandidate = (c: Context<any>, message: (company: string) => Promise<{ to: string; message: Message }>) =>
  later(c, async () => {
    const env = c.env as Env
    if (!env.RESEND_API_KEY || (await setting(env, 'candidate_emails')) !== true) return
    const mail = await message(String((await setting(env, 'company_name')) ?? ''))
    await send(env, mail.to, mail.message)
  })
