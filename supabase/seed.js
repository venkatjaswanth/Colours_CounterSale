import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminUsername = process.env.ADMIN_USERNAME || 'admin';
const adminEmail = process.env.ADMIN_EMAIL || 'admin@stallpos.local';
const adminPassword = process.env.ADMIN_PASSWORD;

if (!supabaseUrl || !serviceRoleKey || !adminPassword) {
  console.error(
    'Missing required environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD in backend/.env'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seedAdmin() {
  console.log(`Provisioning administrator "${adminUsername}"...`);

  // Check if an admin profile already exists for this username
  const { data: existingProfile } = await supabase
    .from('admin_profiles')
    .select('id')
    .eq('username', adminUsername)
    .maybeSingle();

  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  let authUser =
    (existingProfile && listData.users.find((u) => u.id === existingProfile.id)) ||
    listData.users.find((u) => u.email === adminEmail);

  if (!authUser) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    });
    if (createErr) throw createErr;
    authUser = created.user;
    console.log('Created Supabase Auth admin user:', authUser.id);
  } else {
    const { error: updateErr } = await supabase.auth.admin.updateUserById(authUser.id, {
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    });
    if (updateErr) throw updateErr;
    console.log('Updated existing Supabase Auth admin user:', authUser.id);
  }

  const { error: profileErr } = await supabase.from('admin_profiles').upsert(
    {
      id: authUser.id,
      username: adminUsername,
      email: adminEmail,
      must_change_password: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (profileErr) throw profileErr;
  console.log('Admin profile synchronized in admin_profiles.');
}

seedAdmin()
  .then(() => {
    console.log('Seed completed.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
