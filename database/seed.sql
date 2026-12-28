-- DEMO DATA ONLY. Loaded by "npm run db:reset" on a local database.
-- Never run against production: "supabase db push" does not include this file.

update public.website_settings set value = 'true'::jsonb where key = 'is_demo';
update public.website_settings set value = '"demo@example.com"' where key = 'email';
update public.website_settings set value = '"+91 00000 00000"' where key = 'phone';
update public.website_settings set value = '"Demo address, City, India"' where key = 'address';
update public.website_settings set value = '2000' where key = 'founded_year';
update public.website_settings set value = '{"facebook":"https://example.com/facebook","instagram":"https://example.com/instagram","linkedin":"https://example.com/linkedin","whatsapp":"https://example.com/whatsapp"}'
  where key = 'social';
update public.website_settings set value = '[{"label":"Assignments completed","value":100},{"label":"Clients served","value":50},{"label":"Recruitment professionals","value":10}]'
  where key = 'counters';

insert into public.testimonials (name, designation, company, body, approved, is_demo, sort)
select 'Demo Person ' || n, 'Demo designation', 'Demo Company ' || n,
       'Sample testimonial text. Replace it with a genuine quote that the person has approved.', true, true, n
from generate_series(1, 3) n;

insert into public.client_logos (name, approved, is_demo, sort)
select 'Demo Client ' || chr(64 + n), true, true, n from generate_series(1, 6) n;

with company as (insert into public.companies (name) values ('Demo Company') returning id)
insert into public.jobs
  (company_id, confidential, industry_id, title, location, experience_min, experience_max, employment_type,
   salary_min, salary_max, description, responsibilities, requirements, skills, deadline, status, published_at, is_demo)
select company.id, v.hidden, (select id from public.industries where slug = v.industry), v.title, v.location,
       v.emin, v.emax, v.etype, v.smin::bigint, v.smax::bigint,
       'Demo job for local development. It is not a real vacancy.',
       E'Plan and carry out the daily work of the role\nKeep clear records\nWork with the wider team',
       E'Relevant qualification\nGood communication',
       v.skills, v.deadline, v.status::public.job_status, now() - v.age, true
from company, (values
  ('Production Engineer (Demo)', 'manufacturing', 'Pune', 3, 5, 'full_time', 600000, 800000, false, array['Lean', 'Production planning'], current_date + 60, 'published', interval '1 day'),
  ('Accounts Executive (Demo)', 'banking-finance', 'Kolkata', 1, 3, 'full_time', null, null, false, array['Tally', 'GST'], null::date, 'published', interval '2 days'),
  ('Site Safety Officer (Demo)', 'real-estate-construction', 'Ahmedabad', 5, null, 'contract', 800000, 1000000, true, array['Site safety'], current_date + 30, 'published', interval '3 days'),
  ('Quality Analyst (Demo)', 'pharma-healthcare', 'Hyderabad', 2, 4, 'full_time', 400000, 600000, false, array['GMP', 'Documentation'], null, 'published', interval '4 days'),
  ('Java Developer (Demo)', 'information-technology', 'Bengaluru', 3, 6, 'full_time', 1200000, 1800000, false, array['Java', 'SQL'], null, 'published', interval '5 days'),
  ('Logistics Coordinator (Demo)', 'shipping-logistics', 'Chennai', 1, 4, 'full_time', 350000, 500000, false, array['Documentation'], null, 'published', interval '6 days'),
  ('Plant Head (Demo)', 'cement', 'Raipur', 15, null, 'full_time', 2500000, 3500000, true, array['Leadership'], null, 'published', interval '7 days'),
  ('Store Manager (Demo)', 'retail-fmcg', 'Mumbai', 4, 8, 'full_time', 600000, 900000, false, array['Retail operations'], null, 'published', interval '8 days'),
  ('Teaching Assistant (Demo)', 'education', 'Kolkata', 0, 1, 'part_time', 150000, 200000, false, array['Teaching'], null, 'published', interval '9 days'),
  ('Network Trainee (Demo)', 'telecom', 'Delhi', 0, null, 'internship', null, null, false, array['Networking'], null, 'published', interval '10 days'),
  ('Draft Role (Demo)', 'epc', 'Pune', 2, 4, 'full_time', null, null, false, array[]::text[], null, 'draft', interval '11 days'),
  ('Closed Role (Demo)', 'epc', 'Pune', 2, 4, 'full_time', null, null, false, array[]::text[], null, 'closed', interval '12 days'),
  ('Expired Role (Demo)', 'epc', 'Pune', 2, 4, 'full_time', null, null, false, array[]::text[], current_date - 2, 'published', interval '40 days')
) as v(title, industry, location, emin, emax, etype, smin, smax, hidden, skills, deadline, status, age);

update public.website_settings set value = '[
  {"name":"Head office (demo)","address":"Demo address, Kolkata, India","phone":"+91 00000 00000","email":"demo@example.com","mapQuery":"Kolkata, India"},
  {"name":"Branch office (demo)","address":"Demo address, Pune, India","phone":"+91 00000 00001","email":"branch@example.com","mapQuery":"Pune, India"}
]' where key = 'offices';
