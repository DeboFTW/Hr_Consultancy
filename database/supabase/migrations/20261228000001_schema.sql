-- Core schema (spec section 9). Access rules are in the next migration.

create extension if not exists pgcrypto with schema extensions;

create type public.job_status as enum ('draft', 'published', 'closed', 'archived');
create type public.application_status as enum
  ('received', 'under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected');
create type public.enquiry_status as enum ('new', 'in_progress', 'contacted', 'resolved');
create type public.enquiry_type as enum ('contact', 'employer');

-- Staff ----------------------------------------------------------------------
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key in ('super_admin', 'hr_admin', 'recruiter')),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role_id uuid not null references public.roles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, role_id)
);

-- Website content ------------------------------------------------------------
create table public.industries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  overview text not null default '',
  challenges jsonb not null default '[]',
  positions jsonb not null default '[]',
  solutions jsonb not null default '[]',
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  body jsonb not null default '{}',
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.homepage_slides (
  id uuid primary key default gen_random_uuid(),
  headline text not null,
  description text not null,
  art text not null default 'talent' check (art in ('talent', 'team', 'career')),
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  company text not null,
  body text not null,
  approved boolean not null default false,
  is_demo boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.client_logos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  approved boolean not null default false,
  is_demo boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.website_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Candidates -----------------------------------------------------------------
-- No unique email: a public submission never overwrites an earlier record.
-- Staff merge duplicates, which sets merged_into.
create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  email_normalised text generated always as (lower(btrim(email))) stored,
  mobile text not null,
  location text not null default '',
  current_company text,
  designation text,
  experience_years numeric(4, 1) check (experience_years between 0 and 70),
  salary_inr bigint check (salary_inr >= 0),
  industry_id uuid references public.industries (id) on delete set null,
  portfolio_url text,
  source text not null default 'submit_cv' check (source in ('submit_cv', 'application', 'staff')),
  merged_into uuid references public.candidates (id) on delete set null,
  archived_at timestamptz,
  retention_review_at timestamptz,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index candidates_email_idx on public.candidates (email_normalised);
create index candidates_created_idx on public.candidates (created_at desc);
create index candidates_industry_idx on public.candidates (industry_id);

create table public.candidate_education (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  qualification text not null,
  institute text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index candidate_education_candidate_idx on public.candidate_education (candidate_id);

create table public.candidate_skills (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  skill text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (candidate_id, skill)
);
create index candidate_skills_skill_idx on public.candidate_skills (lower(skill));

-- A row is created before the upload. Rows with no candidate after 24 hours
-- (abandoned uploads, deleted candidates) are removed with their files.
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates (id) on delete set null,
  storage_path text not null unique,
  original_name text not null,
  mime_type text not null,
  size_bytes int not null check (size_bytes > 0),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index resumes_candidate_idx on public.resumes (candidate_id);
create index resumes_unattached_idx on public.resumes (created_at) where candidate_id is null;

-- Jobs -----------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies (id) on delete restrict,
  confidential boolean not null default false,
  industry_id uuid references public.industries (id) on delete set null,
  title text not null,
  location text not null,
  experience_min numeric(4, 1) not null default 0 check (experience_min >= 0),
  experience_max numeric(4, 1) check (experience_max >= experience_min),
  employment_type text not null check (employment_type in ('full_time', 'part_time', 'contract', 'internship')),
  salary_min bigint check (salary_min >= 0),
  salary_max bigint check (salary_max >= salary_min),
  description text not null default '',
  responsibilities text not null default '',
  requirements text not null default '',
  skills text[] not null default '{}',
  deadline date,
  status public.job_status not null default 'draft',
  published_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_public_idx on public.jobs (status, published_at desc);
create index jobs_industry_idx on public.jobs (industry_id);

create table public.job_assignments (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, user_id)
);

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('APP-' || upper(encode(extensions.gen_random_bytes(4), 'hex'))),
  job_id uuid not null references public.jobs (id) on delete restrict,
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  resume_id uuid references public.resumes (id) on delete set null,
  email_normalised text not null check (email_normalised = lower(btrim(email_normalised))),
  note text,
  status public.application_status not null default 'received',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_application_per_email_per_job unique (job_id, email_normalised)
);
create index job_applications_candidate_idx on public.job_applications (candidate_id);
create index job_applications_status_idx on public.job_applications (status, created_at desc);

create table public.application_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index application_history_application_idx on public.application_history (application_id, created_at);

create table public.interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  starts_at timestamptz not null,
  time_zone text not null default 'Asia/Kolkata',
  mode text not null check (mode in ('in_person', 'video', 'phone')),
  location text not null default '',
  interviewer text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index interviews_application_idx on public.interviews (application_id);

create table public.recruiter_notes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  application_id uuid references public.job_applications (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index recruiter_notes_candidate_idx on public.recruiter_notes (candidate_id);

-- Enquiries ------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('ENQ-' || upper(encode(extensions.gen_random_bytes(4), 'hex'))),
  type public.enquiry_type not null,
  status public.enquiry_status not null default 'new',
  name text not null,
  email text not null,
  phone text not null,
  subject text,
  message text not null default '',
  company_name text,
  designation text,
  industry_id uuid references public.industries (id) on delete set null,
  location text,
  roles_needed text,
  positions int check (positions > 0),
  experience_level text,
  timeline text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);

create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('CON-' || upper(encode(extensions.gen_random_bytes(4), 'hex'))),
  service_id uuid references public.services (id) on delete set null,
  status public.enquiry_status not null default 'new',
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index consultation_requests_status_idx on public.consultation_requests (status, created_at desc);

-- Compliance -----------------------------------------------------------------
create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates (id) on delete cascade,
  enquiry_id uuid references public.enquiries (id) on delete cascade,
  consent_version text not null,
  consent_text text not null,
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(candidate_id, enquiry_id) = 1)
);
create index consent_records_candidate_idx on public.consent_records (candidate_id);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

create function public.set_published_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger set_published_at before insert or update on public.jobs
  for each row execute function public.set_published_at();

-- updated_at on every table --------------------------------------------------
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format(
      'create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;
