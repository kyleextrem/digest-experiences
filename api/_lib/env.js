export function requireEnv(name) {
  const value = resolveEnv(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getEnv(name, fallback = undefined) {
  return resolveEnv(name) ?? fallback;
}

/**
 * Resolve an env var, including common aliases used across Vite / Next / Vercel.
 * Never prefers a public alias when a server-only name is requested for secrets.
 */
function resolveEnv(name) {
  if (process.env[name]) return process.env[name];

  switch (name) {
    case 'SUPABASE_URL':
      return (
        process.env.NEXT_PUBLIC_SUPABASE_URL ||
        process.env.VITE_SUPABASE_URL ||
        undefined
      );
    case 'SUPABASE_ANON_KEY':
      return (
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY ||
        undefined
      );
    case 'SUPABASE_SERVICE_ROLE_KEY':
      // Modern secret key alias only — never fall back to publishable/anon.
      return process.env.SUPABASE_SECRET_KEY || undefined;
    default:
      return undefined;
  }
}

export function getAppBaseUrl() {
  return (
    process.env.EXPERIENCES_APP_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    'http://localhost:3000'
  ).replace(/\/$/, '');
}

export function isEmailSendEnabled() {
  return process.env.EXPERIENCES_SEND_EMAILS === 'true' && Boolean(process.env.RESEND_API_KEY);
}

export function getAdminAllowlist() {
  const raw = process.env.EXPERIENCES_ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
