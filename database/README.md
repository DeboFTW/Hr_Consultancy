# Database

Supabase PostgreSQL, Auth and Storage.

```
database/
  supabase/config.jsonc   local stack settings
  supabase/migrations/    schema, security rules, reference data (the CLI requires this path)
  seed.sql                DEMO data, local only
```

## Local

Needs Docker. The first start downloads several gigabytes of images.

```bash
npm run db:start     # API :54321, Postgres :54322, captured email :54324
npm run local-env    # writes backend/.dev.vars with the local keys
npm run db:reset     # rebuild from migrations and demo seed (erases local data)
npm run db:stop
```

## Hosted project (production)

1. Create a free project at supabase.com. Choose a region close to your users.
2. `npx supabase login`, then `npx supabase link --workdir database --project-ref <ref>`
3. `npx supabase db push --workdir database` - applies migrations. **Do not add `--include-seed`.**
4. In the dashboard, under Authentication:
   - turn **off** "Allow new users to sign up"
   - minimum password length 10, require letters and digits
   - Site URL: your `https://...workers.dev` address
   - add redirect URL `https://...workers.dev/admin/reset-password`
5. Create the first Super Admin (the secret key is under Project Settings, API keys):

```bash
SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=... \
npm run create-admin -w backend -- --email you@example.com --name "Your Name"
```

Migrations already applied to a hosted project are never edited; add a new file instead.

## Forgotten passwords

"Forgot password" uses Supabase's built-in email, which sends 2 messages an hour and only to
members of your Supabase organisation. For anyone else, set a temporary password:

```bash
SUPABASE_URL=... SUPABASE_SECRET_KEY=... npm run create-admin -w backend -- --email them@example.com --reset
```

## Backup and export (manual, weekly)

The free plan has **no automatic backups**. Run this and keep copies somewhere safe: they contain personal data.

```bash
mkdir -p backups/$(date +%F) && cd backups/$(date +%F)
npx supabase db dump --workdir ../../database --linked --role-only -f roles.sql
npx supabase db dump --workdir ../../database --linked -f schema.sql
npx supabase db dump --workdir ../../database --linked --data-only --use-copy -f data.sql
npx supabase storage cp --workdir ../../database --linked --experimental -r ss:///resumes ./resumes
```

`backups/` is ignored by git. Staff sign-in accounts live in Supabase's `auth` schema, which these
dumps may not include; after restoring into a new project, recreate accounts with `create-admin`.

## Restoring a paused project

Free projects pause after about a week of low activity. Supabase emails a warning first.

1. Open the Supabase dashboard, choose the organisation and the paused project.
2. Click **Resume project** and confirm. Data and settings return as they were.
3. Open `https://<your-site>/api/public/home` to check that the site reads the database again.

This is possible for up to 1 year after pausing ([Supabase docs](https://supabase.com/docs/guides/platform/free-project-pausing)).
While paused, the website still loads its built-in text, but jobs, sign-in and uploads do not work.
