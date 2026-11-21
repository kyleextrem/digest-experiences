export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getEnv(name, fallback = undefined) {
  return process.env[name] ?? fallback;
}

export function getAppBaseUrl() {
  return (
    process.env.EXPERIENCES_APP_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` ||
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
