-- Phase 3: public form submissions and offices.

alter table public.candidates
  add column reference text not null unique default ('CV-' || upper(encode(extensions.gen_random_bytes(4), 'hex'))),
  add column profile_area text;

insert into public.website_settings (key, value, is_public) values ('offices', '[]'::jsonb, true);

-- Records and consent are written together or not at all. Only the server may call these.
-- Guest safety: always a new candidate row; nothing existing is looked up or changed,
-- and a resume can be attached once.
create function public.submit_candidate(payload jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
  new_reference text;
  attached uuid;
begin
  insert into public.candidates
    (full_name, email, mobile, location, current_company, designation, experience_years,
     salary_inr, industry_id, profile_area, portfolio_url, source)
  values (
    payload ->> 'fullName', payload ->> 'email', payload ->> 'mobile', payload ->> 'location',
    nullif(payload ->> 'currentCompany', ''), nullif(payload ->> 'designation', ''),
    (payload ->> 'experienceYears')::numeric, nullif(payload ->> 'salaryInr', '')::numeric::bigint,
    (select id from public.industries where name = payload ->> 'profileArea'),
    payload ->> 'profileArea', nullif(payload ->> 'portfolioUrl', ''), 'submit_cv'
  )
  returning id, reference into new_id, new_reference;

  update public.resumes set candidate_id = new_id
    where id = (payload ->> 'uploadId')::uuid and candidate_id is null and verified_at is not null
    returning id into attached;
  if attached is null then
    raise exception 'resume_unavailable';
  end if;

  insert into public.candidate_education (candidate_id, qualification, institute)
  values (new_id, payload ->> 'qualification', payload ->> 'institute');

  insert into public.candidate_skills (candidate_id, skill)
  select new_id, value from jsonb_array_elements_text(payload -> 'skills');

  insert into public.consent_records (candidate_id, consent_version, consent_text)
  values (new_id, payload ->> 'consentVersion', payload ->> 'consentText');

  return new_reference;
end $$;

create function public.submit_employer_enquiry(payload jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
  new_reference text;
begin
  insert into public.enquiries
    (type, name, email, phone, subject, message, company_name, designation, industry_id,
     location, roles_needed, positions, experience_level, timeline)
  values (
    'employer', payload ->> 'contactPerson', payload ->> 'email', payload ->> 'phone',
    'Hiring: ' || (payload ->> 'industry'), payload ->> 'message', payload ->> 'companyName',
    payload ->> 'designation', (select id from public.industries where name = payload ->> 'industry'),
    payload ->> 'location', payload ->> 'rolesNeeded', (payload ->> 'positions')::int,
    payload ->> 'experienceLevel', payload ->> 'timeline'
  )
  returning id, reference into new_id, new_reference;

  insert into public.consent_records (enquiry_id, consent_version, consent_text)
  values (new_id, payload ->> 'consentVersion', payload ->> 'consentText');

  return new_reference;
end $$;

revoke execute on function public.submit_candidate(jsonb), public.submit_employer_enquiry(jsonb) from public, anon, authenticated;
grant execute on function public.submit_candidate(jsonb), public.submit_employer_enquiry(jsonb) to service_role;
