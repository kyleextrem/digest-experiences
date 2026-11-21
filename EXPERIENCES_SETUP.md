# Newcastle Digest Experiences — setup

Additive Experiences layer on top of the existing Dinner Club site. Dinner Club (HubSpot, Airtable, Humanitix, quiz, Stripe APIs) is unchanged.

## 1. Apply Supabase migration (manual approval required)

Migration file:

`supabase/migrations/20260321000000_experiences_foundation.sql`

Apply via Supabase SQL editor or CLI against the chosen project. Do **not** apply to production without explicit approval.

After applying, create an Auth user for admin, then insert:

```sql
INSERT INTO public.admin_profiles (user_id, email)
VALUES ('AUTH_USER_UUID', 'you@newcastledigest.com');
```

## 2. Environment variables

See `.env.example`. Required for live Experiences APIs:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `EXPERIENCES_ADMIN_EMAILS` (comma-separated; must match `admin_profiles`)
- `EXPERIENCES_APP_URL`

Email sending stays off until you set:

- `EXPERIENCES_SEND_EMAILS=true`
- `RESEND_API_KEY`
- `EXPERIENCES_FROM_EMAIL`
- `EXPERIENCES_NOTIFY_EMAIL`

For local testing without sending mail:

- `EXPERIENCES_SEND_EMAILS=false`
- `EXPERIENCES_EXPOSE_DEV_CONFIRM_PATH=true` (returns confirm/manage paths in API JSON only when mail is not sent)

## 3. Local development

```bash
npm install
npm run dev
```

Public pages render with fallback content if Experiences APIs are unavailable. Registration/partner forms require Supabase + serverless `/api` routes (Vercel or proxied target).

## 4. What stays separate

- Dinner Club HubSpot notify list and Airtable quiz signups
- Main Newcastle Digest newsletter (Beehiiv) — Experiences signup does **not** auto-subscribe
- Events Directory (other product)
