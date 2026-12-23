-- 002_rls_policies.sql
-- Strict Row Level Security: block anonymous access; allow only verified admin or backend service_role

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_token_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bill_items ENABLE ROW LEVEL SECURITY;

-- Revoke direct table privileges from anon
REVOKE ALL ON public.admin_profiles FROM anon;
REVOKE ALL ON public.menu_items FROM anon;
REVOKE ALL ON public.daily_token_counters FROM anon;
REVOKE ALL ON public.bills FROM anon;
REVOKE ALL ON public.bill_items FROM anon;

-- Grant explicit table & sequence privileges to backend service_role
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.menu_items TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_token_counters TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bills TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bill_items TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.bill_number_seq TO service_role;

-- Helper check: current authenticated user is a registered admin
-- Hardened with explicit search_path and schema-qualified references
CREATE OR REPLACE FUNCTION public.is_pos_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles WHERE id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_pos_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_pos_admin() TO authenticated, service_role;

-- Admin-only policies for authenticated JWTs (service_role bypasses RLS automatically)
CREATE POLICY admin_profiles_select_self ON public.admin_profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY menu_items_admin_all ON public.menu_items
  FOR ALL TO authenticated
  USING (public.is_pos_admin())
  WITH CHECK (public.is_pos_admin());

CREATE POLICY bills_admin_select ON public.bills
  FOR SELECT TO authenticated
  USING (public.is_pos_admin());

CREATE POLICY bill_items_admin_select ON public.bill_items
  FOR SELECT TO authenticated
  USING (public.is_pos_admin());
