import { getSupabaseAdmin } from '../config/supabase.js';
import { resolveISTDateRange } from '../utils/dateRange.js';

function mapBill(row) {
  return {
    id: row.id,
    billNumber: row.bill_number,
    tokenNumber: row.token_number,
    tokenDate: row.token_date,
    totalAmount: Number(row.total_amount),
    totalQuantity: row.total_quantity,
    status: row.status,
    createdAt: row.created_at,
    items: (row.bill_items || []).map((bi) => ({
      id: bi.id,
      menuItemId: bi.menu_item_id,
      itemNameSnapshot: bi.item_name_snapshot,
      unitPriceSnapshot: Number(bi.unit_price_snapshot),
      quantity: bi.quantity,
      lineTotal: Number(bi.line_total),
    })),
  };
}

export async function createBill(req, res, next) {
  try {
    const { idempotencyKey, items } = req.validatedBody;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase.rpc('create_confirmed_bill', {
      p_idempotency_key: idempotencyKey,
      p_admin_id: req.admin.id,
      p_items: items,
    });

    if (error) {
      return res.status(400).json({ error: error.message || 'Failed to confirm order' });
    }

    const status = data?.deduplicated ? 200 : 201;
    return res.status(status).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function listBills(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
    const search = (req.query.search || '').trim();
    const preset = req.query.preset || 'all';
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';

    const { startIso, endIso } = resolveISTDateRange(preset, startDate, endDate);
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('bills')
      .select('*, bill_items(*)', { count: 'exact' })
      .eq('status', 'confirmed')
      .order('created_at', { ascending: false });

    if (startIso) query = query.gte('created_at', startIso);
    if (endIso) query = query.lte('created_at', endIso);

    if (search) {
      // Search by bill_number or token_number if numeric
      const numericSearch = Number(search.replace(/^#/, ''));
      if (!Number.isNaN(numericSearch) && Number.isInteger(numericSearch) && numericSearch > 0) {
        query = query.or(
          `bill_number.ilike.%${search}%,token_number.eq.${numericSearch}`
        );
      } else {
        query = query.ilike('bill_number', `%${search}%`);
      }
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) return next(error);

    const total = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.json({
      bills: (data || []).map(mapBill),
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLatestBill(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('bills')
      .select('*, bill_items(*)')
      .eq('status', 'confirmed')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return next(error);
    if (!data) return res.json({ bill: null });

    return res.json({ bill: mapBill(data) });
  } catch (err) {
    return next(err);
  }
}

export async function getBillById(req, res, next) {
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('bills')
      .select('*, bill_items(*)')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Bill not found' });
      }
      return next(error);
    }

    return res.json({ bill: mapBill(data) });
  } catch (err) {
    return next(err);
  }
}
