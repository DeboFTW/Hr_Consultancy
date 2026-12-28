-- Reference data for every environment. No company facts: those are entered by an admin.

insert into public.roles (key, name) values
  ('super_admin', 'Super Admin'),
  ('hr_admin', 'HR Admin'),
  ('recruiter', 'Recruiter');

insert into public.industries (slug, name, sort) values
  ('manufacturing', 'Manufacturing', 1),
  ('epc', 'EPC', 2),
  ('oil-gas-petrochemical', 'Oil, Gas and Petrochemical', 3),
  ('power-utility', 'Power and Utility', 4),
  ('real-estate-construction', 'Real Estate and Construction', 5),
  ('cement', 'Cement', 6),
  ('shipping-logistics', 'Shipping and Logistics', 7),
  ('freight-forwarding', 'Freight Forwarding', 8),
  ('information-technology', 'Information Technology', 9),
  ('laboratories', 'Laboratories', 10),
  ('education', 'Education', 11),
  ('retail-fmcg', 'Retail and FMCG', 12),
  ('printing-packaging', 'Printing and Packaging', 13),
  ('telecom', 'Telecom', 14),
  ('fertilizer-pesticides', 'Fertilizer and Pesticides', 15),
  ('pr-media-advertising', 'PR, Media and Advertising', 16),
  ('pharma-healthcare', 'Pharma and Healthcare', 17),
  ('banking-finance', 'Banking and Finance', 18);

insert into public.services (slug, title, description, sort) values
  ('executive-search', 'Executive Search', 'Discreet search for leadership and senior roles, with structured screening.', 1),
  ('talent-acquisition', 'Talent Acquisition', 'End-to-end hiring support, from requirement analysis to onboarding.', 2),
  ('bulk-hiring', 'Bulk Hiring', 'Planned, high-volume recruitment campaigns for projects and expansions.', 3),
  ('resume-writing', 'Resume Writing', 'Clear, ATS-friendly resumes and LinkedIn profiles that show your strengths.', 4);

insert into public.homepage_slides (headline, description, art, sort) values
  ('The Right Talent. The Right Opportunity.', 'We connect employers who are hiring with people who are ready for their next role, with clear communication on both sides.', 'talent', 1),
  ('Building Teams That Build Businesses.', 'From one leadership hire to a whole new site team, we plan, source and screen around the way your business works.', 'team', 2),
  ('Your Next Career Starts Here.', 'Browse open roles or send us your CV once, and our recruiters can consider you for suitable openings.', 'career', 3);

insert into public.website_settings (key, value, is_public) values
  ('company_name', '"DB HR & Recruitment"'::jsonb, true),
  ('intro', '"Recruitment and HR consultancy for employers and job seekers."'::jsonb, true),
  ('email', '""'::jsonb, true),
  ('phone', '""'::jsonb, true),
  ('address', '""'::jsonb, true),
  ('founded_year', 'null'::jsonb, true),
  ('social', '{}'::jsonb, true),
  ('developer_credit', '""'::jsonb, true),
  ('counters', '[]'::jsonb, true),
  ('about', '{"intro": "We are a recruitment and HR consultancy that treats hiring as a partnership: we listen first, then search with care.", "mission": "To help organisations hire well and help people find work where they can grow.", "vision": "To be a recruitment partner that employers and candidates are glad to return to.", "values": ["Integrity", "Respect", "Clarity", "Confidentiality", "Diligence", "Partnership"]}'::jsonb, true),
  ('is_demo', 'false'::jsonb, true),
  ('resume_max_bytes', '2097152'::jsonb, true),
  ('retention_months', '24'::jsonb, false),
  ('candidate_emails_enabled', 'false'::jsonb, false);
