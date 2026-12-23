import { getSupabaseAdmin, createSupabaseAuthClient } from '../config/supabase.js';

export async function loginAdmin(req, res, next) {
  try {
    const { username, password } = req.validatedBody;
    const supabaseAdmin = getSupabaseAdmin();

    const identifierField = username.includes('@') ? 'email' : 'username';

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, username, email, must_change_password')
      .eq(identifierField, username)
      .single();

    if (profileErr || !profile) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const authClient = createSupabaseAuthClient();
    const { data: authData, error: authErr } = await authClient.auth.signInWithPassword({
      email: profile.email,
      password,
    });

    if (authErr || !authData?.session) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    return res.json({
      accessToken: authData.session.access_token,
      refreshToken: authData.session.refresh_token,
      expiresAt: authData.session.expires_at,
      admin: {
        id: profile.id,
        username: profile.username,
        mustChangePassword: profile.must_change_password,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return res.json({
    admin: {
      id: req.admin.id,
      username: req.admin.username,
      mustChangePassword: req.admin.mustChangePassword,
    },
  });
}

export async function changeAdminPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;

    // Verify current password first
    const authClient = createSupabaseAuthClient();
    const { error: verifyErr } = await authClient.auth.signInWithPassword({
      email: req.admin.email,
      password: currentPassword,
    });

    if (verifyErr) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(req.admin.id, {
      password: newPassword,
    });

    if (updateErr) {
      return res.status(400).json({ error: updateErr.message || 'Failed to update password' });
    }

    const { error: profileErr } = await supabaseAdmin
      .from('admin_profiles')
      .update({ must_change_password: false, updated_at: new Date().toISOString() })
      .eq('id', req.admin.id);

    if (profileErr) {
      return next(profileErr);
    }

    // Revoke existing sessions globally, then issue a fresh session for the active client
    await supabaseAdmin.auth.admin.signOut(req.accessToken, 'global').catch(() => {});

    const { data: freshAuth } = await authClient.auth.signInWithPassword({
      email: req.admin.email,
      password: newPassword,
    });

    return res.json({
      message: 'Password updated successfully.',
      mustChangePassword: false,
      accessToken: freshAuth?.session?.access_token || null,
      refreshToken: freshAuth?.session?.refresh_token || null,
    });
  } catch (err) {
    return next(err);
  }
}

export async function refreshAdminSession(req, res, next) {
  try {
    const { refreshToken } = req.validatedBody;
    const authClient = createSupabaseAuthClient();
    const { data, error } = await authClient.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data?.session) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    return res.json({
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at,
    });
  } catch (err) {
    return next(err);
  }
}
