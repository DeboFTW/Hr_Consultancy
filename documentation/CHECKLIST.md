# Build checklist

Re-read `SPEC.md` and this file at the start of each phase. A box is ticked only after the item has been run and checked.

## Phase 1: Foundation
- [x] Monorepo, tooling, git repository, `.env.example`, README
- [x] Design tokens, self-hosted Geist Sans and Gasoek One
- [x] Logos saved unchanged, favicon
- [x] Buttons, cards, section headings, wavy dividers, loaders
- [x] Top bar, navbar, Services dropdown, mobile drawer
- [x] Footer
- [x] Layout, routing, 404, placeholders for later pages
- [x] Homepage, sections 1-13 of spec section 5, labelled demo data
- [x] Demo data hidden in production builds, empty sections hidden
- [x] Reduced motion, keyboard access, pause controls
- [x] Component and navigation tests
- [x] Visual check at mobile, tablet, laptop, desktop

Not yet checked: real phones, Safari, Firefox, screen reader, Lighthouse.

## Phase 2: Backend
- [x] `LIMITS.md` (official Cloudflare, Supabase, Resend limits, dated) - do first
- [x] Hono on Workers, one Worker serving assets and `/api/*`
- [x] Migrations for all tables in section 9, seed.sql, database/README.md
- [x] RLS, staff auth, first Super Admin script, password reset
- [x] Roles and permissions, CSRF, rate limiting, security headers
- [x] Private resume storage, signed URLs, signature checks, cleanup
- [x] APIs, homepage connected
- [x] API, auth, permission, RLS, upload and duplicate tests

Notes: validation schemas sit beside their module instead of `validators/`. Content, job and admin CRUD APIs
are built with their screens (Phases 3-5). Not yet checked: a hosted Supabase project, a deployed Worker,
the live rate limiter, and the backup commands against a hosted project.

## Phase 3: Public pages
- [x] About
- [x] Four service pages with consultation form
- [x] Industries and 18 industry pages
- [x] Contact (offices, map, WhatsApp link), Hire Talent
- [x] Submit CV (guest safety, resume upload, consent record)
- [x] Privacy and Terms drafts, labelled for legal review
- [x] Turnstile on public forms; tests

All company details and page copy are placeholders to be replaced. Not yet checked: real Turnstile keys,
real phones, Safari, Firefox, screen reader, Lighthouse. Email notifications arrive in Phase 6, so
submissions are only stored; staff screens to read them arrive in Phase 5.

## Phase 4: Job portal
- [x] Listing, search, filters in URL, pagination
- [x] Job details, statuses and deadline rules
- [x] Apply, one application per email per job
- [x] Tests (API, components, end to end)

Jobs are entered in the database until the admin screens exist (Phase 5). JobPosting structured data and
crawler metadata belong to Phase 6.

## Phase 5: Admin
- [x] Overview, Candidates (merge, archive, delete)
- [x] Jobs, Applications, interviews, notes, history
- [x] Enquiries, Content, Settings, Users
- [x] Retention flagging and deletion requests; audit log
- [x] Responsive tables, loading/empty/error states; tests

Services and industries are fixed pages: their text is editable, they cannot be added or removed.
Interview invitations and status emails are Phase 6. Not yet checked: real phones, Safari, Firefox,
screen reader, Lighthouse, a hosted Supabase project.

## Phase 6: Integrations
- [x] Resend templates, failure logging, candidate email switch (off)
- [x] WhatsApp, Maps embed, consent-gated Analytics
- [x] SEO: metadata, Worker injection, sitemap, robots, JSON-LD

Static pages are not prerendered to HTML files: the Worker writes each page's metadata into the response,
so admin edits show without a rebuild. Page body text still needs JavaScript. Not yet checked: a real
Resend key, a real Analytics ID, Google's rich results test, real link previews.

## Phase 7: Release
- [ ] Full tests including end to end
- [ ] Deploy to workers.dev, live checks
- [ ] Docs: setup, deployment, admin, limits, backup/export, paused project
- [ ] GitHub push, handover
