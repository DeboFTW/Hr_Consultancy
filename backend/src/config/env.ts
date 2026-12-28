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
  /** Resend. Without the key, emails are skipped and logged. */
  RESEND_API_KEY?: string
  /** Where staff alerts go. */
  ADMIN_ALERT_EMAIL?: string
  /** Sender. Defaults to Resend's test sender, which reaches only the Resend account owner. */
  EMAIL_FROM?: string
  /** The built website (Workers static assets). */
  ASSETS?: { fetch(request: Request): Promise<Response> }
  LOGIN_LIMITER: RateLimiter
  PUBLIC_LIMITER: RateLimiter
}
