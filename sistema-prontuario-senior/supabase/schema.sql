CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE public.clinic_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_name TEXT NOT NULL,
  legal_name TEXT,
  cnpj TEXT,
  address TEXT,
  phone TEXT,
  whatsapp TEXT,
  technical_manager TEXT,
  logo_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#0F766E',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  professional_registry TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.residents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  room_bed TEXT NOT NULL,
  dependency_level TEXT NOT NULL CHECK (dependency_level IN ('Grau I', 'Grau II', 'Grau III')),
  photo_url TEXT,
  emergency_contact_name TEXT NOT NULL,
  emergency_contact_phone TEXT NOT NULL,
  medical_alerts TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.daily_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id UUID NOT NULL REFERENCES public.residents(id) ON DELETE RESTRICT,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  general_state TEXT NOT NULL,
  feeding_status TEXT NOT NULL,
  hydration_status TEXT NOT NULL,
  hygiene_status TEXT NOT NULL,
  diapers_used INTEGER NOT NULL DEFAULT 0 CHECK (diapers_used >= 0),
  intercurrences TEXT,
  is_amendment BOOLEAN NOT NULL DEFAULT FALSE,
  parent_record_id UUID REFERENCES public.daily_records(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_amendment_parent CHECK (
    (is_amendment = FALSE AND parent_record_id IS NULL) OR
    (is_amendment = TRUE AND parent_record_id IS NOT NULL)
  )
);

CREATE INDEX idx_daily_records_resident_date ON public.daily_records(resident_id, record_date DESC);
CREATE INDEX idx_daily_records_date ON public.daily_records(record_date DESC);
CREATE INDEX idx_residents_active ON public.residents(active);

CREATE OR REPLACE FUNCTION public.prevent_record_tampering()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Registros clinicos sao imutaveis e nao podem ser alterados ou excluidos. Utilize um adendo.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_immutable_daily_records
  BEFORE UPDATE OR DELETE ON public.daily_records
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_record_tampering();

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_residents_updated_at
  BEFORE UPDATE ON public.residents
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_clinic_settings_updated_at
  BEFORE UPDATE ON public.clinic_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, professional_registry)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Profissional da Equipe'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'staff'),
    NEW.raw_user_meta_data->>'professional_registry'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

ALTER TABLE public.clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.residents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clinic_settings_select_public"
  ON public.clinic_settings FOR SELECT
  USING (true);

CREATE POLICY "clinic_settings_admin_all"
  ON public.clinic_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "profiles_select_staff"
  ON public.profiles FOR SELECT
  USING (public.is_active_staff());

CREATE POLICY "profiles_admin_all"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "residents_select_staff"
  ON public.residents FOR SELECT
  USING (public.is_active_staff());

CREATE POLICY "residents_insert_staff"
  ON public.residents FOR INSERT
  WITH CHECK (public.is_active_staff());

CREATE POLICY "residents_update_staff"
  ON public.residents FOR UPDATE
  USING (public.is_active_staff())
  WITH CHECK (public.is_active_staff());

CREATE POLICY "residents_delete_admin"
  ON public.residents FOR DELETE
  USING (public.is_admin());

CREATE POLICY "daily_records_select_staff"
  ON public.daily_records FOR SELECT
  USING (public.is_active_staff());

CREATE POLICY "daily_records_insert_staff"
  ON public.daily_records FOR INSERT
  WITH CHECK (
    public.is_active_staff() AND
    author_id = auth.uid()
  );

INSERT INTO storage.buckets (id, name, public)
VALUES ('resident-photos', 'resident-photos', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "resident_photos_select_staff"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'resident-photos' AND public.is_active_staff());

CREATE POLICY "resident_photos_insert_staff"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'resident-photos' AND public.is_active_staff());