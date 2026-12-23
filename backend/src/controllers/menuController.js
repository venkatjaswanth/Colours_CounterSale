import { getSupabaseAdmin } from '../config/supabase.js';

function mapMenuItem(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    price: Number(row.price),
    imageUrl: row.image_url || '',
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listMenuItems(req, res, next) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('menu_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) return next(error);

    return res.json({ items: (data || []).map(mapMenuItem) });
  } catch (err) {
    return next(err);
  }
}

export async function createMenuItem(req, res, next) {
  try {
    const { name, description, price, imageUrl } = req.validatedBody;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('menu_items')
      .insert({
        name,
        description: description || null,
        price,
        image_url: imageUrl || null,
        is_active: true,
      })
      .select('*')
      .single();

    if (error) return next(error);

    return res.status(201).json({ item: mapMenuItem(data) });
  } catch (err) {
    return next(err);
  }
}

export async function updateMenuItem(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, price, imageUrl } = req.validatedBody;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('menu_items')
      .update({
        name,
        description: description || null,
        price,
        image_url: imageUrl || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      return next(error);
    }

    return res.json({ item: mapMenuItem(data) });
  } catch (err) {
    return next(err);
  }
}

export function setMenuItemActive(isActive) {
  return async (req, res, next) => {
    try {
      const { id } = req.params;
      const supabase = getSupabaseAdmin();

      const { data, error } = await supabase
        .from('menu_items')
        .update({
          is_active: isActive,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Menu item not found' });
        }
        return next(error);
      }

      return res.json({ item: mapMenuItem(data) });
    } catch (err) {
      return next(err);
    }
  };
}
