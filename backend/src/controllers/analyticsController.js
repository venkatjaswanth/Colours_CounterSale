import { getSupabaseAdmin } from '../config/supabase.js';
import { resolveISTDateRange } from '../utils/dateRange.js';

async function fetchConfirmedLineItems(preset, startDate, endDate) {
  const { startIso, endIso } = resolveISTDateRange(preset, startDate, endDate);
  const supabase = getSupabaseAdmin();

  let billsQuery = supabase
    .from('bills')
    .select('id, total_amount, total_quantity, created_at, bill_items(menu_item_id, item_name_snapshot, quantity, line_total)')
    .eq('status', 'confirmed');

  if (startIso) billsQuery = billsQuery.gte('created_at', startIso);
  if (endIso) billsQuery = billsQuery.lte('created_at', endIso);

  const [{ data: billsData, error: billsErr }, { data: menuData, error: menuErr }] =
    await Promise.all([
      billsQuery,
      supabase.from('menu_items').select('id, is_active'),
    ]);

  if (billsErr) throw billsErr;
  if (menuErr) throw menuErr;

  const activeMap = new Map();
  (menuData || []).forEach((m) => activeMap.set(m.id, m.is_active));

  return { bills: billsData || [], activeMap };
}

export async function getStatistics(req, res, next) {
  try {
    const { preset = 'all', startDate = '', endDate = '' } = req.query;
    const { bills, activeMap } = await fetchConfirmedLineItems(preset, startDate, endDate);

    const itemMap = new Map();
    let totalItemsSold = 0;

    bills.forEach((bill) => {
      (bill.bill_items || []).forEach((line) => {
        totalItemsSold += line.quantity;
        const key = `${line.menu_item_id}::${line.item_name_snapshot}`;
        const existing = itemMap.get(key) || {
          menuItemId: line.menu_item_id,
          name: line.item_name_snapshot,
          quantitySold: 0,
          salesAmount: 0,
          isActive: activeMap.get(line.menu_item_id) ?? false,
        };
        existing.quantitySold += line.quantity;
        existing.salesAmount += Number(line.line_total);
        itemMap.set(key, existing);
      });
    });

    const items = Array.from(itemMap.values()).sort((a, b) => b.quantitySold - a.quantitySold);

    return res.json({
      summary: {
        totalBills: bills.length,
        totalItemsSold,
        bestSeller: items[0] || null,
      },
      items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getRevenue(req, res, next) {
  try {
    const { preset = 'all', startDate = '', endDate = '' } = req.query;
    const { bills, activeMap } = await fetchConfirmedLineItems(preset, startDate, endDate);

    const itemMap = new Map();
    let totalRevenue = 0;
    let totalUnits = 0;

    bills.forEach((bill) => {
      totalRevenue += Number(bill.total_amount);
      (bill.bill_items || []).forEach((line) => {
        totalUnits += line.quantity;
        const key = `${line.menu_item_id}::${line.item_name_snapshot}`;
        const existing = itemMap.get(key) || {
          menuItemId: line.menu_item_id,
          name: line.item_name_snapshot,
          unitsSold: 0,
          revenue: 0,
          isActive: activeMap.get(line.menu_item_id) ?? false,
        };
        existing.unitsSold += line.quantity;
        existing.revenue += Number(line.line_total);
        itemMap.set(key, existing);
      });
    });

    const items = Array.from(itemMap.values()).sort((a, b) => b.revenue - a.revenue);
    const totalBills = bills.length;
    const avgBillValue = totalBills > 0 ? Number((totalRevenue / totalBills).toFixed(2)) : 0;

    return res.json({
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalBills,
        totalUnits,
        avgBillValue,
      },
      items,
    });
  } catch (err) {
    return next(err);
  }
}
