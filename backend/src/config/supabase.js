import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

function assertConfig() {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey || !env.supabaseAnonKey) {
    throw new Error('Supabase environment variables are not configured in backend/.env');
  }
}

let _adminClient = null;

export function getSupabaseAdmin() {
  assertConfig();
  if (!_adminClient) {
    _adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return _adminClient;
}

// Per-request client using anon key for user password verification without mutating admin client
export function createSupabaseAuthClient() {
  assertConfig();
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
