CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE public.admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.organizations (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 3),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Conference',
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('online', 'offline')),
  venue TEXT NOT NULL DEFAULT '',
  online_link TEXT,
  organizer_name TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  banner_url TEXT,
  logo_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed', 'cancelled')),
  registration_start TIMESTAMPTZ,
  registration_end TIMESTAMPTZ,
  max_registrations INTEGER CHECK (max_registrations IS NULL OR max_registrations > 0),
  theme JSONB NOT NULL DEFAULT '{"template":"poster","primaryColor":"#D9532B","secondaryColor":"#1F4D3A","backgroundColor":"#FAF7F2","fontPairing":"editorial","btnStyle":"rounded","mode":"light"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.event_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact', 'highlights', 'custom', 'hero', 'registration')),
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  position INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.form_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  field_key TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text', 'textarea', 'email', 'phone', 'number', 'select', 'radio', 'checkbox', 'date', 'file')),
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  validation JSONB NOT NULL DEFAULT '{}'::jsonb,
  position INTEGER NOT NULL DEFAULT 0,
  UNIQUE (event_id, field_key)
);

CREATE TABLE public.ticket_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  registered_count INTEGER NOT NULL DEFAULT 0 CHECK (registered_count >= 0 AND registered_count <= quantity),
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  ticket_category_id UUID NOT NULL REFERENCES public.ticket_categories(id) ON DELETE RESTRICT,
  registration_code TEXT NOT NULL UNIQUE,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  attendee_name TEXT NOT NULL,
  attendee_email TEXT NOT NULL,
  attendee_phone TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_org_id ON public.events(org_id);
CREATE INDEX idx_events_slug ON public.events(slug);
CREATE INDEX idx_event_sections_event_pos ON public.event_sections(event_id, position);
CREATE INDEX idx_form_fields_event_pos ON public.form_fields(event_id, position);
CREATE INDEX idx_ticket_categories_event_pos ON public.ticket_categories(event_id, position);
CREATE INDEX idx_registrations_event_id ON public.registrations(event_id);
CREATE INDEX idx_registrations_code ON public.registrations(registration_code);
CREATE INDEX idx_registrations_event_created ON public.registrations(event_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;

CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.handle_new_organization() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_name TEXT; v_phone TEXT; v_desc TEXT; v_logo TEXT;
BEGIN
  IF COALESCE((NEW.raw_user_meta_data ->> 'is_admin_only')::boolean, FALSE) THEN RETURN NEW; END IF;
  v_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''), split_part(NEW.email, '@', 1));
  v_phone := COALESCE(NEW.raw_user_meta_data ->> 'phone', '');
  v_desc := COALESCE(NEW.raw_user_meta_data ->> 'description', '');
  v_logo := NULLIF(NEW.raw_user_meta_data ->> 'logo_url', '');
  INSERT INTO public.organizations (id, name, email, phone, description, logo_url)
  VALUES (NEW.id, v_name, NEW.email, v_phone, v_desc, v_logo) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created_organization AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_organization();

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.form_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read" ON public.admins FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Orgs read own" ON public.organizations FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Orgs insert own" ON public.organizations FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Orgs update own" ON public.organizations FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Orgs manage own events" ON public.events FOR ALL USING (auth.uid() = org_id OR public.is_admin()) WITH CHECK (auth.uid() = org_id OR public.is_admin());
CREATE POLICY "Public read published events" ON public.events FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Orgs manage own sections" ON public.event_sections FOR ALL USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_sections.event_id AND e.org_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Public read published sections" ON public.event_sections FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_sections.event_id AND e.status = 'published'));
CREATE POLICY "Orgs manage own form fields" ON public.form_fields FOR ALL USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = form_fields.event_id AND e.org_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Public read published form fields" ON public.form_fields FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = form_fields.event_id AND e.status = 'published'));
CREATE POLICY "Orgs manage own tickets" ON public.ticket_categories FOR ALL USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = ticket_categories.event_id AND e.org_id = auth.uid()) OR public.is_admin());
CREATE POLICY "Public read published tickets" ON public.ticket_categories FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = ticket_categories.event_id AND e.status = 'published'));
CREATE POLICY "Orgs read own registrations" ON public.registrations FOR SELECT USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = registrations.event_id AND e.org_id = auth.uid()) OR public.is_admin());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('org-logos', 'org-logos', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('event-media', 'event-media', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media" ON storage.objects FOR SELECT TO public USING (bucket_id IN ('org-logos', 'event-media'));
CREATE POLICY "Auth write own folder" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('org-logos', 'event-media') AND (storage.foldername(name))[1] = auth.uid()::text);
