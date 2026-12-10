GRANT SELECT ON TABLE public.event_sections, public.form_fields, public.ticket_categories TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.event_sections, public.form_fields, public.ticket_categories TO authenticated;
GRANT SELECT ON TABLE public.registrations TO authenticated;
