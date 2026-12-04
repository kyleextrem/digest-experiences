# Collaborative Experiences Upgrade — Completion Report

**Status:** Implemented in repo. Not committed, not deployed, production migration not applied.

## 1. Summary

Extended the existing Experiences app so a collaborative partner session can go from demand → draft → published bookable page → Humanitix booking → commercial tracking → optional launch notify — without replacing waitlists, Dinner Club, or past recaps.

## 2. Reused as-is

- Activity ideas, waitlists, double opt-in, manage tokens, suggestions
- Partner enquiry API + Resend ops notify
- Past experiences / recaps / Dinner Club / Airtable / Humanitix Dinner Club path
- Admin auth (`admin_profiles` + allowlist)
- Existing `confirmed_experiences` + `idea_id` relationship (extended, not replaced)

## 3–9. Screenshots / current public state

Public site focuses on Explore ideas, waitlist, suggestions, past experiences and partners.
**No fictional confirmed experiences** are shown. Upcoming nav/section stays hidden until a real
published session exists. Demo fixtures are not used on public routes.

```bash
npm run dev
# + npm run dev:api if APIs needed
```

## 10. Commercial calculations

`lib/commercial.ts` + admin panel show projected gross, actual ticket revenue, provider payment estimate, ND contribution before overhead/tax. Manual ticket sales entry only.

## 11. Idea → experience

One `experience_ideas` row → many `confirmed_experiences` via `idea_id`. Waitlist on the idea is never consumed when a session launches.

## 12. Migrations (needs your approval) — split for PostgreSQL enum commit rule

The original single-file migration failed in Supabase with:

`ERROR: 55P04: unsafe use of new value "coming_soon" of enum type confirmed_experience_status`

PostgreSQL cannot use a newly added enum label in the **same transaction** as `ALTER TYPE ... ADD VALUE`. Supabase SQL Editor runs a pasted script as one transaction, so enum adds and policies/functions that reference them must be separate commits.

### Corrected files (ordered)

1. `supabase/migrations/20260401000000_collaborative_experiences_enums.sql`  
   Adds only: `coming_soon`, `bookable`, `sold_out`, `archived` to `confirmed_experience_status` (`IF NOT EXISTS`).

2. `supabase/migrations/20260402000000_collaborative_experiences_schema.sql`  
   Partners table, supporting enum **types**, confirmed_experiences columns, launch notification tables, RLS/grants/policies, `public_confirmed_for_idea`. Idempotent for partial re-runs. Refuses to continue if PART 1 labels are missing.

The failed combined file `20260401000000_collaborative_experiences.sql` has been **removed**.

### Exact Supabase SQL Editor steps

1. Open the Experiences project → **SQL Editor**.
2. **Optional pre-check** (read-only) — see whether the failed attempt left anything behind:

```sql
-- Enum labels currently present
SELECT e.enumlabel
FROM pg_enum e
JOIN pg_type t ON t.oid = e.enumtypid
JOIN pg_namespace n ON n.oid = t.typnamespace
WHERE n.nspname = 'public'
  AND t.typname = 'confirmed_experience_status'
ORDER BY e.enumsortorder;

-- Partial objects from a failed/autocommit attempt (expect 0 if the txn rolled back)
SELECT to_regclass('public.experience_partners') AS partners,
       to_regclass('public.experience_launch_notifications') AS launch_notifications,
       EXISTS (
         SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = 'confirmed_experiences'
           AND column_name = 'ticket_price_cents'
       ) AS has_ticket_price_cents;
```

3. Paste **only** the contents of `20260401000000_collaborative_experiences_enums.sql` → **Run**. Confirm success.
4. Re-run the enum label query above; you must see `coming_soon`, `bookable`, `sold_out`, `archived` (plus legacy `announced` / `completed` / `cancelled`).
5. Paste **only** the contents of `20260402000000_collaborative_experiences_schema.sql` → **Run**. Confirm success.
6. Run the post-apply verification queries below.

Do **not** paste both files into one SQL Editor run.

### Post-apply verification (read-only)

```sql
-- 1) All required enum labels
SELECT e.enumlabel
FROM pg_enum e
JOIN pg_type t ON t.oid = e.enumtypid
JOIN pg_namespace n ON n.oid = t.typnamespace
WHERE n.nspname = 'public'
  AND t.typname = 'confirmed_experience_status'
ORDER BY e.enumsortorder;
-- Expect: announced, completed, cancelled, coming_soon, bookable, sold_out, archived
-- (order of new labels may follow add order)

-- 2) New tables
SELECT c.relname
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN (
    'experience_partners',
    'experience_launch_notifications',
    'experience_launch_notification_recipients'
  )
ORDER BY 1;

-- 3) Key confirmed_experiences columns
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'confirmed_experiences'
  AND column_name IN (
    'partner_id',
    'ticket_price_cents',
    'booking_provider',
    'delivery_type',
    'commercial_arrangement',
    'hero_image_url'
  )
ORDER BY 1;

-- 4) Public read policy references new statuses
SELECT polname, pg_get_expr(polqual, polrelid) AS using_expr
FROM pg_policy
WHERE polrelid = 'public.confirmed_experiences'::regclass
  AND polname = 'confirmed_public_read';

-- 5) Existing data still intact (counts should match pre-migration expectations)
SELECT
  (SELECT COUNT(*) FROM public.subscribers) AS subscribers,
  (SELECT COUNT(*) FROM public.subscriber_interests) AS interests,
  (SELECT COUNT(*) FROM public.experience_ideas) AS ideas,
  (SELECT COUNT(*) FROM public.past_experiences) AS past_experiences,
  (SELECT COUNT(*) FROM public.confirmed_experiences) AS confirmed_experiences;

-- 6) Function exists
SELECT proname
FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
  AND proname = 'public_confirmed_for_idea';
```

### Isolated SQL test (not production)

```bash
node scripts/test-collaborative-migrations.mjs
```

Reproduced `55P04` for same-transaction use, then confirmed PART 1 → PART 2 succeeds, schema re-run is idempotent, and seed subscriber/idea/past rows remain.

## 13. Security

- Public confirmed API maps public fields only
- Commercial / contact / notes withheld from anon grants
- Launch send requires admin + `confirmSend: true`
- No service-role keys in client

## 14. Notifications

Admin: Preview recipients → optional CSV export → explicit Approve & send. Deduped by experience (`status=sent` unique). Respects verified + marketing consent. Blocked when `EXPERIENCES_SEND_EMAILS` is false.

## 15. Analytics / SEO

Events: `experience_view`, `booking_click`, `sponsorship_enquiry`. Detail pages use `DocumentMeta` + Event JSON-LD only for confirmed dated sessions.

## 16–17. Compatibility

Dinner Club, Airtable, existing waitlists/subscribers unchanged in behaviour.

## 18. Key files

- Migrations:
  - `supabase/migrations/20260401000000_collaborative_experiences_enums.sql`
  - `supabase/migrations/20260402000000_collaborative_experiences_schema.sql`
- Migration dry-run: `scripts/test-collaborative-migrations.mjs`
- Public: `pages/ExperienceDetail.tsx`, `pages/Events.tsx`, `pages/Home.tsx`, `pages/Partner.tsx`, `pages/Explore.tsx`
- Admin: `components/admin/AdminExperiencesPanel.tsx`
- APIs: `api/experiences/confirmed.js`, `api/admin/confirmed.js`, `api/admin/partners.js`, `api/admin/notify-launch.js`
- Lib: `lib/commercial.ts`, `lib/experienceStatus.ts`, `lib/demoFixtures.ts`

## 19. Tests / build

- `npm run typecheck` — pass
- `npm run test:unit` — 21 pass
- `npm run build` — pass
- `node scripts/test-collaborative-migrations.mjs` — pass (isolated PGlite; reproduces 55P04 then validates split)

## 20. Limitations

- No published confirmed experiences yet — Upcoming stays hidden until you publish a real one in admin
- Public confirmed API requires both migrations (already applied)
- Launch email send still gated by Resend + `EXPERIENCES_SEND_EMAILS` + explicit admin approval

## 21. Needs your approval

1. Apply PART 1 enums migration, then PART 2 schema migration (separate SQL Editor runs) to the Experiences Supabase project
2. Commit / push / deploy
3. Any real subscriber launch email (`EXPERIENCES_SEND_EMAILS=true`)

## 22. First collaborative experience — ops guide

1. Admin → add Partner (display name, public description, website)
2. From demand row → **Create draft** (links idea, keeps waitlist)
3. Fill date (Sydney), venue, summary, ticket price, Humanitix URL, status `coming_soon` or `bookable`
4. Leave **Published** off until ready; publishing bookable requires date + booking URL
5. Preview `/experiences/{slug}` → publish
6. Homepage / Upcoming pick it up automatically
7. Optional: Preview launch recipients → export CSV or Approve & send
8. After event: set status completed, record tickets sold / revenue / fees, link past recap when ready
