-- Phase 6: the analytics tracking ID (public) and the candidate email switch (private, off).
insert into public.website_settings (key, value, is_public) values
  ('ga_id', '""'::jsonb, true),
  ('candidate_emails', 'false'::jsonb, false)
on conflict (key) do nothing;
