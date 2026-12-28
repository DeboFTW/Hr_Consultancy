-- Row Level Security. Staff requests reach the database with their own token,
-- so these rules back up the API checks. The secret key (server only) bypasses them.

create schema if not exists private;

-- True when the signed-in user is active and holds one of the roles.
create function private.has_role(variadic wanted text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.id
    join public.roles r on r.id = ur.role_id
    where p.id = (select auth.uid()) and p.active and r.key = any (wanted)
  )
$$;

create function private.is_assigned(job uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('recruiter') and exists (
    select 1 from public.job_assignments a where a.job_id = job and a.user_id = (select auth.uid())
  )
$$;

grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- Start from nothing, then grant what is needed.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Public website content: the only tables anonymous visitors can read.
grant select on public.industries, public.services, public.homepage_slides,
  public.testimonials, public.client_logos, public.website_settings to anon, authenticated;

create policy public_read on public.industries for select to anon, authenticated using (active);
create policy public_read on public.services for select to anon, authenticated using (active);
create policy public_read on public.homepage_slides for select to anon, authenticated using (active);
create policy public_read on public.testimonials for select to anon, authenticated using (approved);
create policy public_read on public.client_logos for select to anon, authenticated using (approved);
create policy public_read on public.website_settings for select to anon, authenticated using (is_public);

-- Website content management.
grant insert, update, delete on public.industries, public.services, public.homepage_slides,
  public.testimonials, public.client_logos, public.website_settings to authenticated;
do $$
declare t text;
begin
  foreach t in array array['industries', 'services', 'homepage_slides', 'testimonials', 'client_logos'] loop
    execute format($f$create policy content_admin on public.%I for all to authenticated
      using (private.has_role('super_admin', 'hr_admin'))
      with check (private.has_role('super_admin', 'hr_admin'))$f$, t);
  end loop;
end $$;
-- Site settings: Super Admin only.
create policy settings_admin on public.website_settings for all to authenticated
  using (private.has_role('super_admin')) with check (private.has_role('super_admin'));

-- Users and roles.
grant select, insert, update, delete on public.profiles, public.user_roles to authenticated;
grant select on public.roles to authenticated;
create policy staff_read on public.roles for select to authenticated
  using (private.has_role('super_admin', 'hr_admin', 'recruiter'));
create policy own_or_staff_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.has_role('super_admin', 'hr_admin', 'recruiter'));
create policy super_admin_write on public.profiles for all to authenticated
  using (private.has_role('super_admin')) with check (private.has_role('super_admin'));
create policy own_or_admin_read on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('super_admin'));
create policy super_admin_write on public.user_roles for all to authenticated
  using (private.has_role('super_admin')) with check (private.has_role('super_admin'));

-- Candidates and applications: all staff; only admins delete.
grant select, insert, update, delete on public.candidates, public.candidate_education,
  public.candidate_skills, public.resumes, public.job_applications, public.interviews,
  public.recruiter_notes to authenticated;
do $$
declare t text;
begin
  foreach t in array array['candidates', 'candidate_education', 'candidate_skills', 'resumes',
                           'job_applications', 'interviews', 'recruiter_notes'] loop
    execute format($f$create policy staff_read on public.%I for select to authenticated
      using (private.has_role('super_admin', 'hr_admin', 'recruiter'))$f$, t);
  end loop;
  foreach t in array array['candidates', 'candidate_education', 'candidate_skills', 'resumes',
                           'job_applications', 'interviews'] loop
    execute format($f$create policy staff_update on public.%I for update to authenticated
      using (private.has_role('super_admin', 'hr_admin', 'recruiter'))
      with check (private.has_role('super_admin', 'hr_admin', 'recruiter'))$f$, t);
  end loop;
  foreach t in array array['candidates', 'candidate_education', 'candidate_skills', 'resumes',
                           'job_applications', 'interviews'] loop
    execute format($f$create policy staff_insert on public.%I for insert to authenticated
      with check (private.has_role('super_admin', 'hr_admin', 'recruiter'))$f$, t);
  end loop;
  foreach t in array array['candidates', 'resumes', 'job_applications', 'recruiter_notes'] loop
    execute format($f$create policy admin_delete on public.%I for delete to authenticated
      using (private.has_role('super_admin', 'hr_admin'))$f$, t);
  end loop;
  -- Editing a candidate or rescheduling needs these rows to be removable.
  foreach t in array array['candidate_education', 'candidate_skills', 'interviews'] loop
    execute format($f$create policy staff_delete on public.%I for delete to authenticated
      using (private.has_role('super_admin', 'hr_admin', 'recruiter'))$f$, t);
  end loop;
end $$;
-- Notes are always signed by their author, and only the author may change one.
create policy author_update on public.recruiter_notes for update to authenticated
  using (private.has_role('super_admin', 'hr_admin', 'recruiter') and author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));
create policy staff_insert on public.recruiter_notes for insert to authenticated
  with check (private.has_role('super_admin', 'hr_admin', 'recruiter') and author_id = (select auth.uid()));

-- History is written only by the trigger below; nobody edits it.
grant select on public.application_history, public.consent_records to authenticated;
create policy staff_read on public.application_history for select to authenticated
  using (private.has_role('super_admin', 'hr_admin', 'recruiter'));
create policy staff_read on public.consent_records for select to authenticated
  using (private.has_role('super_admin', 'hr_admin', 'recruiter'));

create function private.log_application_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.application_history (application_id, from_status, to_status, changed_by)
    values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status,
            (select id from public.profiles where id = (select auth.uid())));
  end if;
  return new;
end $$;
create trigger log_status after insert or update of status on public.job_applications
  for each row execute function private.log_application_status();

-- Jobs: admins manage all, recruiters view and edit assigned ones.
grant select, insert, update, delete on public.jobs, public.companies, public.job_assignments to authenticated;
create policy admin_all on public.jobs for all to authenticated
  using (private.has_role('super_admin', 'hr_admin'))
  with check (private.has_role('super_admin', 'hr_admin'));
create policy assigned_read on public.jobs for select to authenticated using (private.is_assigned(id));
create policy assigned_update on public.jobs for update to authenticated
  using (private.is_assigned(id)) with check (private.is_assigned(id));
create policy admin_all on public.companies for all to authenticated
  using (private.has_role('super_admin', 'hr_admin'))
  with check (private.has_role('super_admin', 'hr_admin'));
create policy staff_read on public.companies for select to authenticated using (private.has_role('recruiter'));
create policy admin_all on public.job_assignments for all to authenticated
  using (private.has_role('super_admin', 'hr_admin'))
  with check (private.has_role('super_admin', 'hr_admin'));
create policy own_read on public.job_assignments for select to authenticated
  using (user_id = (select auth.uid()));

-- Enquiries: admins only.
grant select, update, delete on public.enquiries, public.consultation_requests to authenticated;
create policy admin_all on public.enquiries for all to authenticated
  using (private.has_role('super_admin', 'hr_admin'))
  with check (private.has_role('super_admin', 'hr_admin'));
create policy admin_all on public.consultation_requests for all to authenticated
  using (private.has_role('super_admin', 'hr_admin'))
  with check (private.has_role('super_admin', 'hr_admin'));

-- Audit log: Super Admin reads; only the server writes.
grant select on public.audit_log to authenticated;
create policy super_admin_read on public.audit_log for select to authenticated
  using (private.has_role('super_admin'));

-- What the public may see of a job. The view runs as its owner on purpose:
-- visitors have no access to jobs or companies, and confidential names stay hidden.
create view public.public_jobs as
  select j.id, j.title, j.location, j.experience_min, j.experience_max, j.employment_type,
         j.salary_min, j.salary_max, j.description, j.responsibilities, j.requirements,
         j.skills, j.deadline, j.published_at, j.is_demo, i.slug as industry_slug,
         case when j.confidential then null else c.name end as company_name
  from public.jobs j
  left join public.companies c on c.id = j.company_id
  left join public.industries i on i.id = j.industry_id
  where j.status = 'published'
    and (j.deadline is null or j.deadline >= (now() at time zone 'Asia/Kolkata')::date);
revoke all on public.public_jobs from anon, authenticated;
grant select on public.public_jobs to anon, authenticated, service_role;

-- Private resume bucket. No storage policies exist, so only the server key and
-- the signed URLs it issues can reach files. The limit is a hard ceiling; the
-- working limit is the resume_max_bytes setting.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);

-- Retention: flag old records for staff review; nothing is deleted automatically.
create function public.flag_retention() returns int
language plpgsql security definer set search_path = '' as $$
declare months int; flagged int;
begin
  select coalesce((select (value #>> '{}')::int from public.website_settings where key = 'retention_months'), 24)
    into months;
  update public.candidates set retention_review_at = now()
    where retention_review_at is null and created_at < now() - make_interval(months => months);
  get diagnostics flagged = row_count;
  return flagged;
end $$;
revoke execute on function public.flag_retention() from public, anon, authenticated;
grant execute on function public.flag_retention() to service_role;
