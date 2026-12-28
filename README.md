# DB HR & Recruitment

HR consultancy and recruitment platform. Spec: `documentation/SPEC.md`. Progress: `documentation/CHECKLIST.md`.

## Status

Phases 1 to 5 are built: public website, job portal, forms and the admin dashboard. Nothing is deployed.
Email, analytics and SEO come in Phase 6. All company details are placeholders.

## Project structure

```
.
├── frontend/                React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/           public pages (home, services, industries, jobs, forms, legal)
│   │   ├── admin/           staff dashboard
│   │   ├── components/      shared UI and form pieces
│   │   ├── layouts/         navbar, footer, mobile menu
│   │   ├── data/            built-in page text and demo content
│   │   ├── services/        API calls and content loading
│   │   ├── hooks/  schemas/  types/  styles/  assets/
│   │   └── test/            component tests
│   ├── public/              favicon and security headers
│   └── scripts/             end-to-end and visual checks
├── backend/                 Hono API on Cloudflare Workers
│   ├── src/
│   │   ├── modules/         admin, auth, content, jobs, resumes, submissions, maintenance
│   │   ├── middleware/      sign-in, roles, request checks
│   │   ├── config/  utils/
│   │   └── index.ts         entry point
│   ├── scripts/             create a staff account, write local settings
│   └── test/                API, permission and database tests
├── shared/                  rules used by both frontend and backend
├── database/                Supabase migrations, demo data, backup guide
├── documentation/           spec, checklist, free-tier limits, image sources
├── .env.example             variables to set (no real values)
└── package.json             root scripts
```

## Run

Needs Node 22 or newer, Docker, and Google Chrome for the browser checks.

```bash
npm install
npm run db:start     # local Supabase with demo data (first run is slow)
npm run local-env    # writes backend/.dev.vars
npm run build        # the Worker serves this folder
npm run dev:api      # API on http://localhost:8787
npm run dev          # in a second terminal: http://localhost:5173
```

Create a local staff account with `create-admin` (see `database/README.md`), then open `/admin`.
For design work without a backend: `VITE_SHOW_DEMO=true npm run dev`.

## Checks

```bash
npm run typecheck
npm test             # frontend and backend; backend needs the local database
npm run e2e          # real Workers runtime + Chrome; needs the local database, port 8787 free
npm run visual       # public page screenshots and accessibility, no backend needed
```

## API

| Route | Who |
|---|---|
| `GET /api/health`, `GET /api/public/home`, `services/:slug`, `industries/:slug` | anyone |
| `POST /api/forms/contact`, `consultation`, `employer` | anyone, Turnstile, rate limited |
| `GET /api/public/jobs` (`q`, `location`, `industry`, `type`, `experience`, `salary`, `page`), `jobs/:id` | anyone; open jobs only |
| `POST /api/forms/application` | anyone with a verified upload; once per email per job |
| `POST /api/forms/cv` | anyone with a verified upload, rate limited |
| `POST /api/auth/login`, `forgot-password`, `reset-password` | anyone, rate limited |
| `POST /api/auth/logout`, `GET /api/auth/me` | staff |
| `POST /api/uploads/resume`, `.../:id/verify` | anyone, rate limited; starting an upload needs Turnstile |
| `/api/admin/overview`, `candidates`, `applications` | any staff |
| `/api/admin/jobs` | admins; recruiters see and edit assigned jobs |
| `/api/admin/enquiries`, `content`, `settings`, `images` | admins (most settings: Super Admin only) |
| `/api/admin/users`, `audit` | Super Admin |
| `GET /api/admin/resumes/:id/download` | staff; logged |

## Admin

Sign in at `/admin`. The Super Admin adds other staff under Users and is shown a temporary password once.
Deleting a candidate removes their records and resume files. Records older than the retention period are
flagged (Candidates, "Due for retention review"); nothing is deleted automatically.

## Deploy

Prepare the hosted database first (`database/README.md`). When an update adds a migration, run
`npx supabase db push --workdir database` **before** deploying. Then, from `backend/`, run
`npx wrangler login` and `npx wrangler secret put` for each backend variable in `.env.example`
(leave `ALLOWED_ORIGINS` unset). For the bot check, create a free Turnstile widget in the Cloudflare
dashboard and set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Without a secret key the forms
refuse every submission. From the root: `npm run deploy`.

## Email, analytics and search

**Email alerts** (free Resend account): set `RESEND_API_KEY` and `ADMIN_ALERT_EMAIL` with
`wrangler secret put`. Without a verified domain, Resend delivers only to your Resend account's own
address, so use that address. Alerts hold a name, a reference and a link, not contact details.
Submissions are saved even if email fails; failures appear in the Worker logs.

**Candidate emails** stay off. After verifying a domain in Resend, set `EMAIL_FROM` to an address on
it, then tick "Email candidates" under Settings in `/admin`.

**Analytics** (optional): enter the Google Analytics ID under Settings. Visitors are asked first. In
Google Analytics, turn off "Page changes based on browser history events" under Enhanced measurement,
or page views are counted twice.

**Search engines:** `/sitemap.xml`, `/robots.txt`, page titles, link previews and job data are produced
by the Worker. While the "demo data" setting is on, pages ask not to be indexed. The preview image is
`frontend/public/og.png`; replace it if the company name changes.
