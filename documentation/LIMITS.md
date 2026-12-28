# Free-tier limits

Checked on **2026-12-28** against official pages. Limits change; re-check before launch.

## Cloudflare Workers Free

| Limit | Value | Source |
|---|---|---|
| Worker requests | 100,000 per day | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| CPU time per request and per cron run | 10 ms (network waiting not counted) | same |
| Subrequests per request | 50 | same |
| Memory / Worker size / startup | 128 MB / 64 MiB / 1 s | same |
| Cron triggers | 5 per account | same |
| Static asset requests | free and unlimited; 20,000 files, 25 MiB each | [Static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) |
| Rate limiting binding | approximate, per location, 10 s or 60 s windows | [Rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) |
| Turnstile | free, 20 widgets, unlimited challenges | [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) |

## Supabase Free

| Limit | Value | Source |
|---|---|---|
| Database | 500 MB | [Pricing](https://supabase.com/pricing) |
| File storage / largest file | 1 GB / 50 MB | same |
| Egress | 5 GB, plus 5 GB cached | same |
| Monthly active users | 50,000 | same |
| Active projects | 2 | same |
| Inactivity | **paused after 1 week** | same |
| Automatic backups | **none** | same |
| Built-in auth email | **2 per hour, only to members of the Supabase organisation** | [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) |

## Resend Free

| Limit | Value | Source |
|---|---|---|
| Email | 100 per day, 3,000 per month (UTC) | [Quotas](https://resend.com/docs/knowledge-base/account-quotas-and-limits) |
| Rate | 10 requests per second per team | same |
| Domains | up to 3 verified | same |
| Data retention | 30 days | same |

## What this means for the design

| Constraint | Plan |
|---|---|
| 10 ms CPU | No password hashing or file parsing in the Worker. Supabase Auth handles passwords; file checks read only a few bytes. |
| 1 GB storage | At the 2 MB cap that is at least 500 resumes, typically a few thousand. Abandoned uploads are deleted; the admin overview will show usage (Phase 5). |
| 100,000 Worker requests a day | Page views now run the Worker (for metadata), as well as API calls. Built files under `/assets` do not. |
| 500 MB database | Enough for this data for years. The audit log is the fastest-growing table. |
| Pausing after a week of low activity | Supabase says a few database requests a day are typically enough. Site visits count, and a daily Worker cron queries the database. Not guaranteed: watch for the warning email. Restore steps (up to 1 year) are in `database/README.md`. [Source](https://supabase.com/docs/guides/platform/free-project-pausing) |
| No backups | Manual `supabase db dump` plus a storage export, weekly. Steps in `database/README.md`. |
| Auth email limits | Password reset by email works only for organisation members. Fallbacks: a Super Admin sets a temporary password (`backend/scripts/create-admin.mjs`), or connect Resend as SMTP once a domain is verified. |
| No verified domain | Admin alerts only; candidate email stays off. |
| Rate limiting is approximate | Good enough against casual abuse; Turnstile is added with the public forms (Phase 3). |

Nothing here needs a paid plan. The one thing free tiers cannot give is a guarantee against data loss: if the weekly manual backup is skipped, there is no other copy.
