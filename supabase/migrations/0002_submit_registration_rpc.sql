CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_unique_email_per_event
  ON public.registrations (event_id, lower(attendee_email));

CREATE OR REPLACE FUNCTION public.submit_registration(
  p_event_slug TEXT,
  p_ticket_category_id UUID,
  p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_ticket public.ticket_categories%ROWTYPE;
  v_field RECORD;
  v_total_registered INTEGER;
  v_val TEXT;
  v_name TEXT;
  v_email TEXT;
  v_phone TEXT;
  v_code TEXT;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE slug = p_event_slug FOR UPDATE;
  IF NOT FOUND OR v_event.status <> 'published' THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'window_closed', 'message', 'Registrations are currently closed for this event.');
  END IF;

  IF v_event.registration_start IS NOT NULL AND NOW() < v_event.registration_start THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'window_closed', 'message', 'Registrations have not opened yet.');
  END IF;
  IF v_event.registration_end IS NOT NULL AND NOW() > v_event.registration_end THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'window_closed', 'message', 'The registration deadline has passed.');
  END IF;

  SELECT * INTO v_ticket FROM public.ticket_categories WHERE id = p_ticket_category_id AND event_id = v_event.id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'invalid_data', 'message', 'Please choose a valid ticket category.');
  END IF;
  IF v_ticket.registered_count >= v_ticket.quantity THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'sold_out', 'message', 'This ticket category is sold out.');
  END IF;

  IF v_event.max_registrations IS NOT NULL THEN
    SELECT COALESCE(SUM(registered_count), 0) INTO v_total_registered FROM public.ticket_categories WHERE event_id = v_event.id;
    IF v_total_registered >= v_event.max_registrations THEN
      RETURN jsonb_build_object('ok', FALSE, 'error_code', 'sold_out', 'message', 'This event has reached full capacity.');
    END IF;
  END IF;

  FOR v_field IN SELECT field_key, label, is_required FROM public.form_fields WHERE event_id = v_event.id LOOP
    IF v_field.is_required THEN
      v_val := NULLIF(trim(COALESCE(p_answers ->> v_field.field_key, '')), '');
      IF v_val IS NULL THEN
        RETURN jsonb_build_object('ok', FALSE, 'error_code', 'invalid_data', 'message', format('%s is required.', v_field.label));
      END IF;
    END IF;
  END LOOP;

  v_name := COALESCE(NULLIF(trim(p_answers ->> 'full_name'), ''), NULLIF(trim(p_answers ->> 'name'), ''), 'Guest');
  v_email := NULLIF(trim(COALESCE(p_answers ->> 'email', '')), '');
  v_phone := COALESCE(trim(p_answers ->> 'phone'), '');

  IF v_email IS NULL OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'invalid_data', 'message', 'Please enter a valid email address.');
  END IF;

  IF EXISTS (SELECT 1 FROM public.registrations WHERE event_id = v_event.id AND lower(attendee_email) = lower(v_email)) THEN
    RETURN jsonb_build_object('ok', FALSE, 'error_code', 'already_registered', 'message', 'This email is already registered for this event.');
  END IF;

  LOOP
    v_code := 'EVT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.registrations WHERE registration_code = v_code);
  END LOOP;

  INSERT INTO public.registrations (event_id, ticket_category_id, registration_code, answers, attendee_name, attendee_email, attendee_phone)
  VALUES (v_event.id, v_ticket.id, v_code, p_answers, v_name, lower(v_email), v_phone);

  UPDATE public.ticket_categories SET registered_count = registered_count + 1 WHERE id = v_ticket.id;

  RETURN jsonb_build_object('ok', TRUE, 'registration_code', v_code, 'event_title', v_event.title, 'ticket_name', v_ticket.name, 'attendee_name', v_name, 'attendee_email', lower(v_email));
END;
$$;

REVOKE ALL ON FUNCTION public.submit_registration(TEXT, UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_registration(TEXT, UUID, JSONB) TO anon, authenticated;
