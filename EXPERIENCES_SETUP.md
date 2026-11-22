# Newcastle Digest Experiences — setup

Additive Experiences layer on top of the existing Dinner Club site. Dinner Club (HubSpot, Airtable, Humanitix, quiz, Stripe APIs) is unchanged.

## 1. Create a dedicated Supabase project

Recommended:

- **Name:** `newcastle-digest-experiences`
- **Region:** `ap-southeast-2` (Sydney) — closest to Newcastle, NSW
- **Plan:** Free is fine to start

Do not reuse Jobs / Playgrounds / Studio projects for Experiences data.

## 2. Apply the foundation migration (manual approval required)

Migration file:

`supabase/migrations/20260321000000_experiences_foundation.sql`

Apply via Supabase SQL editor (paste full file) or CLI against the Experiences project only.

Do **not** apply to production/shared projects without explicit approval.

## 3. Authentication

In Supabase Auth settings for this project:

1. Enable **Email** provider.
2. Disable public sign-ups if you only want manually created admins (recommended).
3. Create your admin user under **Authentication → Users** (email + password).
4. Copy the user’s UUID, then in SQL editor:

```sql
INSERT INTO public.admin_profiles (user_id, email)
VALUES ('AUTH_USER_UUID', 'you@newcastledigest.com');
```

The email must also appear in `EXPERIENCES_ADMIN_EMAILS`.

## 4. Environment variables

See `.env.example`. Required for live Experiences APIs:

| Variable | Where |
|----------|--------|
| `SUPABASE_URL` | Local `.env.local` + Vercel (server) |
| `SUPABASE_ANON_KEY` | Local + Vercel (server) |
| `SUPABASE_SERVICE_ROLE_KEY` | Local + Vercel **server only** — never `VITE_` |
| `VITE_SUPABASE_URL` | Local + Vercel (client/admin login) |
| `VITE_SUPABASE_ANON_KEY` | Local + Vercel (client/admin login) |
| `EXPERIENCES_ADMIN_EMAILS` | Local + Vercel (comma-separated) |
| `EXPERIENCES_APP_URL` | Local + Vercel (public site origin) |

Email sending stays off until you set:

- `EXPERIENCES_SEND_EMAILS=true`
- `RESEND_API_KEY`
- `EXPERIENCES_FROM_EMAIL`
- `EXPERIENCES_NOTIFY_EMAIL`

For local testing without sending mail:

- `EXPERIENCES_SEND_EMAILS=false`
- `EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH=true` (returns confirm/manage paths in API JSON only when mail is not sent)

## 5. Local development

```bash
npm install
npm run dev
```

Public pages render with fallback content if Experiences APIs are unavailable. Registration/partner forms require Supabase + serverless `/api` routes (Vercel or proxied target).

## 6. What stays separate

- Dinner Club HubSpot notify list and Airtable quiz signups
- Main Newcastle Digest newsletter (Beehiiv) — Experiences signup does **not** auto-subscribe
- Events Directory (other product)
