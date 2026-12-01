CREATE TABLE public.email_settings_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  settings_key text NOT NULL DEFAULT 'default',
  settings jsonb NOT NULL,
  changed_by uuid,
  changed_by_email text,
  changed_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX email_settings_history_key_changed_at_idx
  ON public.email_settings_history (settings_key, changed_at DESC);

CREATE INDEX email_settings_history_changed_by_idx
  ON public.email_settings_history (changed_by);

GRANT SELECT, INSERT ON public.email_settings_history TO authenticated;
GRANT ALL ON public.email_settings_history TO service_role;

ALTER TABLE public.email_settings_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read email settings history"
  ON public.email_settings_history
  FOR SELECT
  TO authenticated
  USING ((select public.is_staff((select auth.uid()))));

CREATE POLICY "Staff can insert email settings history"
  ON public.email_settings_history
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (select public.is_staff((select auth.uid())))
    AND changed_by = (select auth.uid())
  );