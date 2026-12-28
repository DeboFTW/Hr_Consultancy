import { createClient } from '@supabase/supabase-js'
import type { Env } from '../config/env'

const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }

/** Visitor access: Row Level Security allows public content only. */
export const publicClient = (env: Env) => createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, options)

/** Full access. Use only after the server has checked what the caller may do. */
export const adminClient = (env: Env) => createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, options)

/** Acts as a signed-in staff member, so Row Level Security applies to them. */
export const userClient = (env: Env, token: string) =>
  createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    ...options,
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
