-- Collaborative experiences upgrade (2027) — PART 2 of 2
-- Additive only. Do not apply to production without explicit approval.
--
-- Prerequisites:
--   1. PART 1 applied and committed:
--      20260401000000_collaborative_experiences_enums.sql
--   2. Verify with:
--      SELECT enumlabel
--      FROM pg_enum e
--      JOIN pg_type t ON t.oid = e.enumtypid
--      WHERE t.typname = 'confirmed_experience_status'
--      ORDER BY enumsortorder;
--
-- Idempotent / partial-apply safe: IF NOT EXISTS, DROP IF EXISTS where needed.
-- Does not drop or recreate existing core tables or the confirmed_experience_status type.
-- Preserves subscribers, waitlists, ideas, past experiences, and Dinner Club data.

-- ---------------------------------------------------------------------------
-- Partners (public branding fields vs private operational fields)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experience_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  business_name text NOT NULL,
  display_name text NOT NULL,
  logo_url text,
  website_url text,
  public_description text NOT NULL DEFAULT '',
  contact_name text,
  contact_email extensions.citext,
  hubspot_company_id text,
  internal_notes text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS experience_partners_set_updated_at ON public.experience_partners;
CREATE TRIGGER experience_partners_set_updated_at
  BEFORE UPDATE ON public.experience_partners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Supporting enum types (new types; safe to create in this migration)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'commercial_arrangement_type'
  ) THEN
    CREATE TYPE public.commercial_arrangement_type AS ENUM (
      'nd_operated',
      'revenue_share',
      'fixed_per_person',
      'fixed_provider_payment',
      'referral_commission',
      'other'
    );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'settlement_status'
  ) THEN
    CREATE TYPE public.settlement_status AS ENUM (
      'not_started',
      'awaiting_provider',
      'awaiting_nd',
      'settled',
      'written_off'
    );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'booking_provider'
  ) THEN
    CREATE TYPE public.booking_provider AS ENUM (
      'humanitix',
      'other_external',
      'none'
    );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'experience_delivery_type'
  ) THEN
    CREATE TYPE public.experience_delivery_type AS ENUM (
      'nd_original',
      'collaborative',
      'sponsored'
    );
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Guard: PART 1 enum labels must already be committed
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  missing text[];
BEGIN
  SELECT array_agg(required.label)
  INTO missing
  FROM (VALUES ('coming_soon'), ('bookable'), ('sold_out'), ('archived')) AS required(label)
  WHERE NOT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'confirmed_experience_status'
      AND e.enumlabel = required.label
  );

  IF missing IS NOT NULL THEN
    RAISE EXCEPTION
      'Missing confirmed_experience_status labels: %. Apply and commit 20260401000000_collaborative_experiences_enums.sql first, then re-run this file.',
      array_to_string(missing, ', ');
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Extend confirmed_experiences
-- ---------------------------------------------------------------------------
ALTER TABLE public.confirmed_experiences
  ADD COLUMN IF NOT EXISTS hero_image_url text,
  ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS intro text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS body text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS experience_type text,
  ADD COLUMN IF NOT EXISTS delivery_type public.experience_delivery_type NOT NULL DEFAULT 'nd_original',
  ADD COLUMN IF NOT EXISTS partner_id uuid REFERENCES public.experience_partners (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sponsor_name text,
  ADD COLUMN IF NOT EXISTS sponsor_logo_url text,
  ADD COLUMN IF NOT EXISTS sponsor_blurb text,
  ADD COLUMN IF NOT EXISTS ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS duration_minutes integer,
  ADD COLUMN IF NOT EXISTS location_notes text,
  ADD COLUMN IF NOT EXISTS ticket_price_cents integer,
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'AUD',
  ADD COLUMN IF NOT EXISTS capacity integer,
  ADD COLUMN IF NOT EXISTS whats_included text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS what_to_expect text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS accessibility_notes text,
  ADD COLUMN IF NOT EXISTS age_restriction text,
  ADD COLUMN IF NOT EXISTS what_to_bring text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS booking_conditions text,
  ADD COLUMN IF NOT EXISTS faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS booking_provider public.booking_provider NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS past_experience_id uuid REFERENCES public.past_experiences (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS operational_notes text,
  ADD COLUMN IF NOT EXISTS promotional_ready boolean NOT NULL DEFAULT false,
  -- Commercial tracking (admin / service-role only)
  ADD COLUMN IF NOT EXISTS commercial_arrangement public.commercial_arrangement_type NOT NULL DEFAULT 'nd_operated',
  ADD COLUMN IF NOT EXISTS tickets_sold integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS gross_ticket_revenue_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refunds_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS revenue_share_percent numeric(5,2),
  ADD COLUMN IF NOT EXISTS provider_fee_per_person_cents integer,
  ADD COLUMN IF NOT EXISTS fixed_provider_fee_cents integer,
  ADD COLUMN IF NOT EXISTS referral_commission_cents integer,
  ADD COLUMN IF NOT EXISTS ticketing_costs_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS additional_expenses_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sponsorship_revenue_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS provider_allocation_cents integer,
  ADD COLUMN IF NOT EXISTS nd_contribution_cents integer,
  ADD COLUMN IF NOT EXISTS settlement_status public.settlement_status NOT NULL DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS commercial_notes text;

CREATE INDEX IF NOT EXISTS confirmed_experiences_starts_at_idx
  ON public.confirmed_experiences (starts_at ASC NULLS LAST);
CREATE INDEX IF NOT EXISTS confirmed_experiences_idea_id_idx
  ON public.confirmed_experiences (idea_id);
CREATE INDEX IF NOT EXISTS confirmed_experiences_partner_id_idx
  ON public.confirmed_experiences (partner_id);
CREATE INDEX IF NOT EXISTS confirmed_experiences_public_list_idx
  ON public.confirmed_experiences (is_published, status, starts_at);

-- ---------------------------------------------------------------------------
-- Launch notifications (explicit admin approval required to send)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experience_launch_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experience_id uuid NOT NULL REFERENCES public.confirmed_experiences (id) ON DELETE CASCADE,
  idea_id uuid REFERENCES public.experience_ideas (id) ON DELETE SET NULL,
  subject text NOT NULL,
  preview_text text,
  body_html text NOT NULL,
  recipient_count integer NOT NULL DEFAULT 0,
  approved_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  approved_at timestamptz,
  sent_at timestamptz,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'approved', 'sending', 'sent', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS experience_launch_one_sent_per_experience_idx
  ON public.experience_launch_notifications (experience_id)
  WHERE status = 'sent';

CREATE TABLE IF NOT EXISTS public.experience_launch_notification_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.experience_launch_notifications (id) ON DELETE CASCADE,
  subscriber_id uuid NOT NULL REFERENCES public.subscribers (id) ON DELETE CASCADE,
  email extensions.citext NOT NULL,
  sent_at timestamptz,
  skipped_reason text,
  UNIQUE (notification_id, subscriber_id)
);

DROP TRIGGER IF EXISTS experience_launch_notifications_set_updated_at
  ON public.experience_launch_notifications;
CREATE TRIGGER experience_launch_notifications_set_updated_at
  BEFORE UPDATE ON public.experience_launch_notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Fix missing approval_notes column referenced by earlier recap migration
-- ---------------------------------------------------------------------------
ALTER TABLE public.past_experiences
  ADD COLUMN IF NOT EXISTS approval_notes text[] NOT NULL DEFAULT '{}';

-- ---------------------------------------------------------------------------
-- RLS / grants
-- ---------------------------------------------------------------------------
ALTER TABLE public.experience_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_launch_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_launch_notification_recipients ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.experience_partners FROM anon, authenticated;
REVOKE ALL ON TABLE public.experience_launch_notifications FROM anon, authenticated;
REVOKE ALL ON TABLE public.experience_launch_notification_recipients FROM anon, authenticated;

-- Public may only read active partner branding fields.
GRANT SELECT (
  id,
  slug,
  business_name,
  display_name,
  logo_url,
  website_url,
  public_description,
  is_active,
  created_at,
  updated_at
) ON TABLE public.experience_partners TO anon, authenticated;

GRANT ALL ON TABLE public.experience_partners TO authenticated;
GRANT SELECT ON TABLE public.experience_launch_notifications TO authenticated;
GRANT SELECT ON TABLE public.experience_launch_notification_recipients TO authenticated;

DROP POLICY IF EXISTS partners_public_read ON public.experience_partners;
CREATE POLICY partners_public_read ON public.experience_partners
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS partners_admin_all ON public.experience_partners;
CREATE POLICY partners_admin_all ON public.experience_partners
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

DROP POLICY IF EXISTS launch_notifications_admin_select ON public.experience_launch_notifications;
CREATE POLICY launch_notifications_admin_select ON public.experience_launch_notifications
  FOR SELECT TO authenticated
  USING (public.is_experiences_admin());

DROP POLICY IF EXISTS launch_recipients_admin_select ON public.experience_launch_notification_recipients;
CREATE POLICY launch_recipients_admin_select ON public.experience_launch_notification_recipients
  FOR SELECT TO authenticated
  USING (public.is_experiences_admin());

-- Replace confirmed public read policy to support the fuller lifecycle.
-- Uses new enum labels that must already be committed (PART 1).
DROP POLICY IF EXISTS confirmed_public_read ON public.confirmed_experiences;

CREATE POLICY confirmed_public_read ON public.confirmed_experiences
  FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    AND status IN (
      'announced',
      'coming_soon',
      'bookable',
      'sold_out',
      'completed',
      'cancelled'
    )
  );

-- Public column grants: withhold commercial / operational internals.
REVOKE ALL ON TABLE public.confirmed_experiences FROM anon, authenticated;
GRANT SELECT (
  id,
  slug,
  title,
  status,
  starts_at,
  ends_at,
  duration_minutes,
  venue,
  location_notes,
  summary,
  intro,
  body,
  experience_type,
  delivery_type,
  partner_id,
  sponsor_name,
  sponsor_logo_url,
  sponsor_blurb,
  hero_image_url,
  gallery,
  ticket_price_cents,
  currency,
  capacity,
  whats_included,
  what_to_expect,
  accessibility_notes,
  age_restriction,
  what_to_bring,
  booking_url,
  booking_provider,
  booking_conditions,
  faqs,
  idea_id,
  past_experience_id,
  seo_title,
  seo_description,
  is_published,
  created_at,
  updated_at
) ON TABLE public.confirmed_experiences TO anon, authenticated;

GRANT ALL ON TABLE public.confirmed_experiences TO authenticated;

-- ---------------------------------------------------------------------------
-- Public helper: related published sessions for an idea (public fields only)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.public_confirmed_for_idea(p_idea_id uuid)
RETURNS TABLE (
  id uuid,
  slug text,
  title text,
  status public.confirmed_experience_status,
  starts_at timestamptz,
  ends_at timestamptz,
  venue text,
  summary text,
  intro text,
  hero_image_url text,
  ticket_price_cents integer,
  currency text,
  booking_url text,
  booking_provider public.booking_provider,
  idea_id uuid,
  partner_display_name text,
  partner_logo_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.id,
    c.slug,
    c.title,
    c.status,
    c.starts_at,
    c.ends_at,
    c.venue,
    c.summary,
    c.intro,
    c.hero_image_url,
    c.ticket_price_cents,
    c.currency,
    c.booking_url,
    c.booking_provider,
    c.idea_id,
    p.display_name AS partner_display_name,
    p.logo_url AS partner_logo_url
  FROM public.confirmed_experiences c
  LEFT JOIN public.experience_partners p
    ON p.id = c.partner_id
   AND p.is_active = true
  WHERE c.idea_id = p_idea_id
    AND c.is_published = true
    AND c.status IN (
      'announced',
      'coming_soon',
      'bookable',
      'sold_out',
      'completed',
      'cancelled'
    )
  ORDER BY c.starts_at ASC NULLS LAST;
$$;

REVOKE ALL ON FUNCTION public.public_confirmed_for_idea(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_confirmed_for_idea(uuid) TO anon, authenticated, service_role;
