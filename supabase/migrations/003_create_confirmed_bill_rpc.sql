-- 003_create_confirmed_bill_rpc.sql
-- Atomic order confirmation, idempotency deduplication, IST daily token allocation, and price snapshots

CREATE OR REPLACE FUNCTION create_confirmed_bill(
  p_idempotency_key UUID,
  p_admin_id UUID,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_bill bills%ROWTYPE;
  v_existing_items JSONB;
  v_token_date DATE;
  v_token_number INTEGER;
  v_bill_number TEXT;
  v_bill_id UUID;
  v_total_quantity INTEGER := 0;
  v_total_amount NUMERIC(10, 2) := 0;
  v_item JSONB;
  v_menu_id UUID;
  v_qty INTEGER;
  v_menu_rec RECORD;
  v_line_total NUMERIC(10, 2);
  v_created_bill bills%ROWTYPE;
  v_created_items JSONB;
BEGIN
  -- 0. Serialize simultaneous requests sharing the same idempotency key
  PERFORM pg_advisory_xact_lock(hashtext(p_idempotency_key::text));

  -- 1. Idempotency check: return existing bill if already confirmed
  SELECT * INTO v_existing_bill
  FROM public.bills
  WHERE idempotency_key = p_idempotency_key;

  IF FOUND THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'id', bi.id,
      'menuItemId', bi.menu_item_id,
      'itemNameSnapshot', bi.item_name_snapshot,
      'unitPriceSnapshot', bi.unit_price_snapshot,
      'quantity', bi.quantity,
      'lineTotal', bi.line_total
    ) ORDER BY bi.created_at), '[]'::jsonb)
    INTO v_existing_items
    FROM bill_items bi
    WHERE bi.bill_id = v_existing_bill.id;

    RETURN jsonb_build_object(
      'deduplicated', true,
      'bill', jsonb_build_object(
        'id', v_existing_bill.id,
        'billNumber', v_existing_bill.bill_number,
        'tokenNumber', v_existing_bill.token_number,
        'tokenDate', v_existing_bill.token_date,
        'totalAmount', v_existing_bill.total_amount,
        'totalQuantity', v_existing_bill.total_quantity,
        'status', v_existing_bill.status,
        'createdAt', v_existing_bill.created_at,
        'items', v_existing_items
      )
    );
  END IF;

  -- 2. Validate admin exists
  IF NOT EXISTS (SELECT 1 FROM admin_profiles WHERE id = p_admin_id) THEN
    RAISE EXCEPTION 'Unauthorized administrator';
  END IF;

  -- 3. Validate items array
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  -- 4. Validate each requested item against active menu_items and compute authoritative totals
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_menu_id := (v_item->>'menuItemId')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be greater than zero';
    END IF;

    SELECT id, name, price, is_active
    INTO v_menu_rec
    FROM public.menu_items
    WHERE id = v_menu_id
    FOR SHARE;

    IF NOT FOUND OR v_menu_rec.is_active IS NOT TRUE THEN
      RAISE EXCEPTION 'Menu item % is unavailable or archived', v_menu_id;
    END IF;

    v_line_total := ROUND(v_menu_rec.price * v_qty, 2);
    v_total_quantity := v_total_quantity + v_qty;
    v_total_amount := v_total_amount + v_line_total;
  END LOOP;

  -- 5. Compute Asia/Kolkata calendar date & atomically increment daily token
  v_token_date := (now() AT TIME ZONE 'Asia/Kolkata')::DATE;

  INSERT INTO daily_token_counters (token_date, last_token)
  VALUES (v_token_date, 1)
  ON CONFLICT (token_date)
  DO UPDATE SET last_token = daily_token_counters.last_token + 1
  RETURNING last_token INTO v_token_number;

  -- 6. Generate globally unique sequential bill number
  v_bill_number := LPAD(nextval('bill_number_seq')::TEXT, 3, '0');

  -- 7. Insert confirmed bill
  INSERT INTO bills (
    bill_number,
    token_number,
    token_date,
    idempotency_key,
    total_amount,
    total_quantity,
    status,
    created_by
  )
  VALUES (
    v_bill_number,
    v_token_number,
    v_token_date,
    p_idempotency_key,
    v_total_amount,
    v_total_quantity,
    'confirmed',
    p_admin_id
  )
  RETURNING * INTO v_created_bill;

  v_bill_id := v_created_bill.id;

  -- 8. Insert immutable bill_items snapshots
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_menu_id := (v_item->>'menuItemId')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    SELECT id, name, price
    INTO v_menu_rec
    FROM menu_items
    WHERE id = v_menu_id;

    INSERT INTO bill_items (
      bill_id,
      menu_item_id,
      item_name_snapshot,
      unit_price_snapshot,
      quantity,
      line_total
    )
    VALUES (
      v_bill_id,
      v_menu_rec.id,
      v_menu_rec.name,
      v_menu_rec.price,
      v_qty,
      ROUND(v_menu_rec.price * v_qty, 2)
    );
  END LOOP;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', bi.id,
    'menuItemId', bi.menu_item_id,
    'itemNameSnapshot', bi.item_name_snapshot,
    'unitPriceSnapshot', bi.unit_price_snapshot,
    'quantity', bi.quantity,
    'lineTotal', bi.line_total
  ) ORDER BY bi.created_at), '[]'::jsonb)
  INTO v_created_items
  FROM bill_items bi
  WHERE bi.bill_id = v_bill_id;

  RETURN jsonb_build_object(
    'deduplicated', false,
    'bill', jsonb_build_object(
      'id', v_created_bill.id,
      'billNumber', v_created_bill.bill_number,
      'tokenNumber', v_created_bill.token_number,
      'tokenDate', v_created_bill.token_date,
      'totalAmount', v_created_bill.total_amount,
      'totalQuantity', v_created_bill.total_quantity,
      'status', v_created_bill.status,
      'createdAt', v_created_bill.created_at,
      'items', v_created_items
    )
  );
END;
$$;

-- Restrict RPC execution strictly to backend service_role
REVOKE ALL ON FUNCTION public.create_confirmed_bill(UUID, UUID, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_confirmed_bill(UUID, UUID, JSONB) TO service_role;
