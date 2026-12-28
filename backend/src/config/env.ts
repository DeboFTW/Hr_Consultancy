export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

export interface Env {
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
  /** Server only. Bypasses Row Level Security. */
  SUPABASE_SECRET_KEY: string
  /** Public address of the site, used in password reset links. */
  SITE_URL: string
  /** Extra origins allowed to send changes (the Vite dev server). Comma separated. */
  ALLOWED_ORIGINS?: string
  /** Cloudflare Turnstile. Without the secret, public forms refuse submissions. */
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
  LOGIN_LIMITER: RateLimiter
  PUBLIC_LIMITER: RateLimiter
}
