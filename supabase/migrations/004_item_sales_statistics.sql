-- 004_item_sales_statistics.sql
-- Persistent item-wise sales statistics table updated automatically via triggers

CREATE TABLE IF NOT EXISTS public.item_sales_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id UUID UNIQUE REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  item_name TEXT NOT NULL,
  total_quantity_sold INTEGER NOT NULL DEFAULT 0 CHECK (total_quantity_sold >= 0),
  total_revenue NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_revenue >= 0),
  is_menu_active BOOLEAN NOT NULL DEFAULT true,
  last_sold_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_item_sales_stats_qty_desc
  ON public.item_sales_statistics (total_quantity_sold DESC);

-- Strict RLS & permissions
ALTER TABLE public.item_sales_statistics ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.item_sales_statistics FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.item_sales_statistics TO service_role;

CREATE POLICY item_sales_statistics_admin_select ON public.item_sales_statistics
  FOR SELECT TO authenticated
  USING (public.is_pos_admin());

-- Trigger: increment statistics whenever a confirmed bill item is inserted
CREATE OR REPLACE FUNCTION public.increment_item_sales_statistics()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bill_status TEXT;
  v_is_active BOOLEAN;
BEGIN
  SELECT status INTO v_bill_status
  FROM public.bills
  WHERE id = NEW.bill_id;

  IF v_bill_status <> 'confirmed' THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(is_active, true) INTO v_is_active
  FROM public.menu_items
  WHERE id = NEW.menu_item_id;

  INSERT INTO public.item_sales_statistics (
    menu_item_id,
    item_name,
    total_quantity_sold,
    total_revenue,
    is_menu_active,
    last_sold_at,
    updated_at
  )
  VALUES (
    NEW.menu_item_id,
    NEW.item_name_snapshot,
    NEW.quantity,
    NEW.line_total,
    COALESCE(v_is_active, true),
    now(),
    now()
  )
  ON CONFLICT (menu_item_id)
  DO UPDATE SET
    item_name = EXCLUDED.item_name,
    total_quantity_sold = public.item_sales_statistics.total_quantity_sold + EXCLUDED.total_quantity_sold,
    total_revenue = public.item_sales_statistics.total_revenue + EXCLUDED.total_revenue,
    is_menu_active = EXCLUDED.is_menu_active,
    last_sold_at = now(),
    updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_increment_item_sales_statistics ON public.bill_items;
CREATE TRIGGER trg_increment_item_sales_statistics
  AFTER INSERT ON public.bill_items
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_item_sales_statistics();

-- Trigger: keep is_menu_active synced when a menu item is archived/restored (never deletes stats)
CREATE OR REPLACE FUNCTION public.sync_item_sales_menu_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.item_sales_statistics
  SET
    is_menu_active = NEW.is_active,
    updated_at = now()
  WHERE menu_item_id = NEW.id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_item_sales_menu_status ON public.menu_items;
CREATE TRIGGER trg_sync_item_sales_menu_status
  AFTER UPDATE OF is_active ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_item_sales_menu_status();

-- Backfill existing confirmed sales
INSERT INTO public.item_sales_statistics (
  menu_item_id,
  item_name,
  total_quantity_sold,
  total_revenue,
  is_menu_active,
  last_sold_at,
  updated_at
)
SELECT
  bi.menu_item_id,
  MAX(bi.item_name_snapshot) AS item_name,
  SUM(bi.quantity)::INTEGER AS total_quantity_sold,
  SUM(bi.line_total)::NUMERIC(12, 2) AS total_revenue,
  COALESCE(BOOL_OR(m.is_active), false) AS is_menu_active,
  MAX(b.created_at) AS last_sold_at,
  now()
FROM public.bill_items bi
JOIN public.bills b ON b.id = bi.bill_id
LEFT JOIN public.menu_items m ON m.id = bi.menu_item_id
WHERE b.status = 'confirmed'
GROUP BY bi.menu_item_id
ON CONFLICT (menu_item_id)
DO UPDATE SET
  item_name = EXCLUDED.item_name,
  total_quantity_sold = EXCLUDED.total_quantity_sold,
  total_revenue = EXCLUDED.total_revenue,
  is_menu_active = EXCLUDED.is_menu_active,
  last_sold_at = EXCLUDED.last_sold_at,
  updated_at = now();
