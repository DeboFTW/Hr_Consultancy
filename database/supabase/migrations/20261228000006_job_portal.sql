-- Phase 4: job search and guest applications.

-- New columns go at the end so the view can be replaced in place.
-- search_text never includes the company name: it may be confidential.
create or replace view public.public_jobs as
  select j.id, j.title, j.location, j.experience_min, j.experience_max, j.employment_type,
         j.salary_min, j.salary_max, j.description, j.responsibilities, j.requirements,
         j.skills, j.deadline, j.published_at, j.is_demo, i.slug as industry_slug,
         case when j.confidential then null else c.name end as company_name,
         j.confidential, i.name as industry_name,
         concat_ws(' ', j.title, j.location, array_to_string(j.skills, ' '), j.description,
                   j.responsibilities, j.requirements) as search_text
  from public.jobs j
  left join public.companies c on c.id = j.company_id
  left join public.industries i on i.id = j.industry_id
  where j.status = 'published'
    and (j.deadline is null or j.deadline >= (now() at time zone 'Asia/Kolkata')::date);

-- One transaction: candidate, resume, application and consent, or nothing.
-- Guest safety: always a new candidate row; staff merge duplicates later.
-- The unique constraint on (job_id, email_normalised) refuses a second application.
create function public.submit_application(payload jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  job uuid := (payload ->> 'jobId')::uuid;
  new_id uuid;
  attached uuid;
  new_reference text;
begin
  -- Locks the job so it cannot be closed while the application is written.
  perform 1 from public.jobs j
    where j.id = job and j.status = 'published'
      and (j.deadline is null or j.deadline >= (now() at time zone 'Asia/Kolkata')::date)
    for share;
  if not found then
    raise exception 'job_unavailable';
  end if;

  insert into public.candidates
    (full_name, email, mobile, location, current_company, experience_years, industry_id, source)
  values (
    payload ->> 'fullName', payload ->> 'email', payload ->> 'mobile', payload ->> 'location',
    nullif(payload ->> 'currentCompany', ''), (payload ->> 'experienceYears')::numeric,
    (select industry_id from public.jobs where id = job), 'application'
  )
  returning id into new_id;

  update public.resumes set candidate_id = new_id
    where id = (payload ->> 'uploadId')::uuid and candidate_id is null and verified_at is not null
    returning id into attached;
  if attached is null then
    raise exception 'resume_unavailable';
  end if;

  insert into public.job_applications (job_id, candidate_id, resume_id, email_normalised, note)
  values (job, new_id, attached, lower(btrim(payload ->> 'email')), nullif(payload ->> 'note', ''))
  returning reference into new_reference;

  insert into public.consent_records (candidate_id, consent_version, consent_text)
  values (new_id, payload ->> 'consentVersion', payload ->> 'consentText');

  return new_reference;
end $$;

revoke execute on function public.submit_application(jsonb) from public, anon, authenticated;
grant execute on function public.submit_application(jsonb) to service_role;
