-- Replace <ORG_UUID> with your test organization user UUID
INSERT INTO public.organizations (id, name, email, phone, description)
VALUES ('<ORG_UUID>', 'Patna Design Collective', 'hello@patnadesign.org', '+91 98765 43210', 'Independent design & tech community.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.events (id, org_id, title, slug, category, event_date, start_time, end_time, mode, venue, organizer_name, contact_email, status, max_registrations)
VALUES
  ('10000000-0000-0000-0000-000000000001', '<ORG_UUID>', 'Kshitij TechFest 2027', 'kshitij-techfest-2027', 'Technology', '2027-03-14', '09:30', '17:30', 'offline', 'Gyan Bhawan Auditorium, Patna', 'Patna Design Collective', 'hello@patnadesign.org', 'published', 200),
  ('10000000-0000-0000-0000-000000000002', '<ORG_UUID>', 'Summer Packaging Lab',  'summer-packaging-lab',  'Workshop',   '2027-05-18', '11:00', '16:00', 'offline', 'Studio 4B, Patna',             'Patna Design Collective', 'hello@patnadesign.org', 'draft',     40),
  ('10000000-0000-0000-0000-000000000003', '<ORG_UUID>', 'Autumn Poster Workshop','autumn-poster-2026',  'Design',     '2026-11-14', '10:00', '15:00', 'offline', 'Art Annex, Patna',             'Patna Design Collective', 'hello@patnadesign.org', 'closed',    30)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ticket_categories (id, event_id, name, quantity, registered_count, position)
VALUES
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Student Pass',      120, 28, 0),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'General Admission',  80,  7, 1),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Standard Pass',      30,  5, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.registrations (event_id, ticket_category_id, registration_code, attendee_name, attendee_email, attendee_phone, answers, created_at)
SELECT
  CASE WHEN gs <= 35 THEN '10000000-0000-0000-0000-000000000001'::uuid ELSE '10000000-0000-0000-0000-000000000003'::uuid END,
  CASE
    WHEN gs <= 28 THEN '20000000-0000-0000-0000-000000000001'::uuid
    WHEN gs <= 35 THEN '20000000-0000-0000-0000-000000000002'::uuid
    ELSE               '20000000-0000-0000-0000-000000000003'::uuid
  END,
  'EVT-' || LPAD((1000 + gs)::text, 6, '0'),
  'Attendee ' || gs,
  'attendee' || gs || '@example.com',
  '+91 98765 000' || LPAD(gs::text, 2, '0'),
  jsonb_build_object('college', 'NIT Patna', 'year_of_study', '3rd Year'),
  NOW() - (gs || ' hours')::interval
FROM generate_series(1, 40) AS gs
ON CONFLICT DO NOTHING;
