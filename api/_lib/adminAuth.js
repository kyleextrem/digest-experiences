import { createUserClient } from './supabase.js';
import { getAdminAllowlist } from './env.js';

/**
 * Verifies Bearer JWT and enforces admin_profiles + env allowlist server-side.
 */
export async function requireAdmin(req) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return { ok: false, status: 401, error: 'Unauthorised' };
  }

  const accessToken = match[1];
  const supabase = createUserClient(accessToken);
  const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);

  if (userError || !userData?.user?.email) {
    return { ok: false, status: 401, error: 'Unauthorised' };
  }

  const email = userData.user.email.toLowerCase();
  const allowlist = getAdminAllowlist();
  if (allowlist.length === 0 || !allowlist.includes(email)) {
    return { ok: false, status: 403, error: 'Forbidden' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('user_id, email')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return { ok: false, status: 403, error: 'Forbidden' };
  }

  return {
    ok: true,
    user: userData.user,
    email,
    supabase,
  };
}
