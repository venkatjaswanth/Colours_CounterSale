import { getSupabaseAdmin } from '../config/supabase.js';

const PASSWORD_CHANGE_ALLOWED_PATHS = new Set([
  '/api/auth/me',
  '/api/auth/change-password',
]);

export async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const supabase = getSupabaseAdmin();
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);

    if (userErr || !userData?.user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    const { data: profile, error: profileErr } = await supabase
      .from('admin_profiles')
      .select('id, username, email, must_change_password')
      .eq('id', userData.user.id)
      .single();

    if (profileErr || !profile) {
      return res.status(403).json({ error: 'Administrator access required' });
    }

    req.admin = {
      id: profile.id,
      username: profile.username,
      email: profile.email,
      mustChangePassword: profile.must_change_password,
    };
    req.accessToken = token;

    // Enforce first-login password change at the API boundary
    const requestPath = `${req.baseUrl}${req.path}`;
    if (profile.must_change_password && !PASSWORD_CHANGE_ALLOWED_PATHS.has(requestPath)) {
      return res.status(403).json({
        error: 'Initial password change required before accessing counter operations.',
        code: 'PASSWORD_CHANGE_REQUIRED',
      });
    }

    return next();
  } catch (err) {
    return next(err);
  }
}
