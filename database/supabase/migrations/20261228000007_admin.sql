-- Phase 5: admin dashboard.

alter table public.candidates
  add column search_text text generated always as (full_name || ' ' || email || ' ' || mobile) stored,
  add column retention_kept_at timestamptz;

-- "Keep" restarts the retention period for that candidate.
create or replace function public.flag_retention() returns int
language plpgsql security definer set search_path = '' as $$
declare months int; flagged int;
begin
  select coalesce((select (value #>> '{}')::int from public.website_settings where key = 'retention_months'), 24)
    into months;
  update public.candidates set retention_review_at = now()
    where retention_review_at is null and merged_into is null
      and coalesce(retention_kept_at, created_at) < now() - make_interval(months => months);
  get diagnostics flagged = row_count;
  return flagged;
end $$;

-- Moves everything from a duplicate onto the record being kept. Only the server may call this.
create function public.merge_candidates(source_id uuid, target_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.candidates where id in (source_id, target_id) and merged_into is null for update;
  if source_id = target_id or (select count(*) from public.candidates where id in (source_id, target_id) and merged_into is null) <> 2 then
    raise exception 'merge_invalid';
  end if;
  update public.resumes set candidate_id = target_id where candidate_id = source_id;
  update public.job_applications set candidate_id = target_id where candidate_id = source_id;
  update public.recruiter_notes set candidate_id = target_id where candidate_id = source_id;
  update public.consent_records set candidate_id = target_id where candidate_id = source_id;
  update public.candidate_education set candidate_id = target_id where candidate_id = source_id;
  insert into public.candidate_skills (candidate_id, skill)
    select target_id, skill from public.candidate_skills where candidate_id = source_id
    on conflict do nothing;
  delete from public.candidate_skills where candidate_id = source_id;
  update public.candidates set merged_into = target_id where merged_into = source_id;
  update public.candidates set merged_into = target_id, archived_at = now() where id = source_id;
end $$;
revoke execute on function public.merge_candidates(uuid, uuid) from public, anon, authenticated;
grant execute on function public.merge_candidates(uuid, uuid) to service_role;

-- All three kinds of enquiry in one list. security_invoker keeps Row Level Security in force.
create view public.staff_enquiries with (security_invoker = true) as
  select id, reference, type::text as kind, status, name, email, subject, company_name, created_at
  from public.enquiries
  union all
  select id, reference, 'consultation', status, name, email, subject, null, created_at
  from public.consultation_requests;
revoke all on public.staff_enquiries from anon, authenticated;
grant select on public.staff_enquiries to authenticated, service_role;

-- HR Admins manage website content, including these two settings.
create policy content_settings on public.website_settings for update to authenticated
  using (key in ('about', 'counters') and private.has_role('hr_admin'))
  with check (key in ('about', 'counters') and private.has_role('hr_admin'));

insert into public.website_settings (key, value, is_public) values
  ('logo_url', '""'::jsonb, true),
  ('logo_dark_url', '""'::jsonb, true);

-- Public images (company and client logos). Uploads need a link issued by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 1048576, array['image/png', 'image/jpeg', 'image/webp']);

-- A recruiter may edit an assigned job, but publishing, closing and the company
-- are admin decisions. This holds even when the database is called directly.
create function private.guard_job_admin_fields() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not private.has_role('super_admin', 'hr_admin')
     and (new.status, new.company_id, new.confidential) is distinct from (old.status, old.company_id, old.confidential) then
    raise exception 'Only an admin may change the status or company of a job.' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_admin_fields before update on public.jobs
  for each row execute function private.guard_job_admin_fields();
