/**
 * End-to-end registration journey against local API + live Experiences Supabase.
 * Forces EXPERIENCES_SEND_EMAILS=false for this process so no real mail is sent.
 *
 * Usage: node scripts/e2e-registration.mjs
 */
import { pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const API = process.env.E2E_API_BASE || 'http://localhost:3001';

loadEnvFile(path.join(root, '.env.local'));
process.env.EXPERIENCES_SEND_EMAILS = 'false';
process.env.EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH = 'true';

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function jsonFetch(url, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function serviceClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  assert(url && key, 'Missing SUPABASE_URL / service role key');
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function main() {
  const stamp = Date.now();
  const email = `experiences-e2e-${stamp}@example.invalid`;
  const firstName = 'E2E';
  const supabase = serviceClient();

  console.log('1) Load ideas');
  const ideasRes = await jsonFetch(`${API}/api/experiences/ideas`);
  assert(ideasRes.res.status === 200, `ideas failed: ${ideasRes.res.status}`);
  assert(ideasRes.data.ideas?.length >= 2, 'Need at least two ideas');
  const ideaA = ideasRes.data.ideas[0];
  const ideaB = ideasRes.data.ideas[1];
  console.log('   ideas ok', ideaA.slug, ideaB.slug);

  console.log('2) Register with two interests');
  const registerRes = await jsonFetch(`${API}/api/experiences/register`, {
    method: 'POST',
    body: JSON.stringify({
      firstName,
      email,
      ideaIds: [ideaA.id, ideaB.id],
      marketingConsent: true,
      website: '',
    }),
  });
  assert(registerRes.res.status === 200, `register failed: ${registerRes.res.status}`);
  assert(registerRes.data.devConfirmPath, 'Expected devConfirmPath when email sending is off');
  const confirmToken = new URL(
    registerRes.data.devConfirmPath,
    'http://localhost'
  ).searchParams.get('token');
  assert(confirmToken, 'Missing confirm token');

  console.log('3) Confirm email');
  const confirmRes = await jsonFetch(`${API}/api/experiences/confirm`, {
    method: 'POST',
    body: JSON.stringify({ token: confirmToken }),
  });
  assert(confirmRes.res.status === 200, `confirm failed: ${JSON.stringify(confirmRes.data)}`);
  assert(confirmRes.data.ok === true, 'confirm not ok');
  assert(confirmRes.data.interestCount === 2, `expected 2 interests, got ${confirmRes.data.interestCount}`);
  assert(confirmRes.data.devManagePath, 'Expected devManagePath');

  console.log('4) Verify subscriber + interests in DB');
  const { data: subscriber } = await supabase
    .from('subscribers')
    .select('id, email, email_verified_at')
    .eq('email', email)
    .single();
  assert(subscriber?.email_verified_at, 'Subscriber not verified');
  const { data: interests } = await supabase
    .from('subscriber_interests')
    .select('idea_id')
    .eq('subscriber_id', subscriber.id);
  assert(interests?.length === 2, `DB interests=${interests?.length}`);

  console.log('5) Reuse confirm token should fail');
  const reuseConfirm = await jsonFetch(`${API}/api/experiences/confirm`, {
    method: 'POST',
    body: JSON.stringify({ token: confirmToken }),
  });
  assert(reuseConfirm.res.status === 400, 'Reused confirm token should 400');

  console.log('6) Re-register same email as update + change interests');
  const rereg = await jsonFetch(`${API}/api/experiences/register`, {
    method: 'POST',
    body: JSON.stringify({
      firstName,
      email,
      ideaIds: [ideaA.id],
      marketingConsent: true,
      website: '',
    }),
  });
  assert(rereg.data.devConfirmPath, 'Expected update confirm path');
  const updateToken = new URL(rereg.data.devConfirmPath, 'http://localhost').searchParams.get(
    'token'
  );
  const updateConfirm = await jsonFetch(`${API}/api/experiences/confirm`, {
    method: 'POST',
    body: JSON.stringify({ token: updateToken }),
  });
  assert(updateConfirm.data.interestCount === 1, 'Update should leave 1 interest');

  const { data: afterUpdate } = await supabase
    .from('subscriber_interests')
    .select('idea_id')
    .eq('subscriber_id', subscriber.id);
  assert(afterUpdate?.length === 1, `after update DB interests=${afterUpdate?.length}`);
  assert(afterUpdate[0].idea_id === ideaA.id, 'Wrong remaining interest');

  console.log('7) Manage preferences via secure link');
  const manageToken = new URL(
    updateConfirm.data.devManagePath,
    'http://localhost'
  ).searchParams.get('token');
  const manageGet = await jsonFetch(
    `${API}/api/experiences/manage?token=${encodeURIComponent(manageToken)}`
  );
  assert(manageGet.res.status === 200, 'manage GET failed');
  const managePost = await jsonFetch(`${API}/api/experiences/manage`, {
    method: 'POST',
    body: JSON.stringify({ token: manageToken, ideaIds: [ideaB.id] }),
  });
  assert(managePost.data.ok === true, 'manage POST failed');
  assert(managePost.data.interestCount === 1, 'manage should set 1 interest');

  const manageReuse = await jsonFetch(`${API}/api/experiences/manage`, {
    method: 'POST',
    body: JSON.stringify({ token: manageToken, ideaIds: [ideaA.id, ideaB.id] }),
  });
  assert(manageReuse.res.status === 400, 'Reused manage token should 400');

  console.log('8) General waitlist (no ideas)');
  const generalEmail = `experiences-e2e-general-${stamp}@example.invalid`;
  const generalReg = await jsonFetch(`${API}/api/experiences/register`, {
    method: 'POST',
    body: JSON.stringify({
      firstName: 'General',
      email: generalEmail,
      ideaIds: [],
      marketingConsent: true,
      website: '',
    }),
  });
  const generalToken = new URL(
    generalReg.data.devConfirmPath,
    'http://localhost'
  ).searchParams.get('token');
  const generalConfirm = await jsonFetch(`${API}/api/experiences/confirm`, {
    method: 'POST',
    body: JSON.stringify({ token: generalToken }),
  });
  assert(generalConfirm.data.interestCount === 0, 'General waitlist should have 0 interests');

  console.log('9) Public ideas still hide exact small counts');
  const ideasAfter = await jsonFetch(`${API}/api/experiences/ideas`);
  const signal = ideasAfter.data.ideas.find((idea) => idea.id === ideaB.id);
  assert(
    signal.interestCount === null || signal.interestCount >= 20,
    'Public exact counts should stay null while small'
  );
  assert(signal.popularity === 'early' || signal.popularity === 'growing' || signal.popularity === 'high', 'Expected qualitative popularity');

  console.log('10) Cleanup test rows');
  await supabase.from('subscribers').delete().eq('email', email);
  await supabase.from('subscribers').delete().eq('email', generalEmail);
  await supabase.from('registration_requests').delete().ilike('email', 'experiences-e2e-%');

  console.log('E2E registration journey passed');
}

main().catch((error) => {
  console.error('E2E_FAILED', error.message || error);
  process.exit(1);
});
