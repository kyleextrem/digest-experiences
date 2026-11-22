-- Newcastle Digest Experiences foundation
-- Additive only. Do not apply without explicit approval.
-- Public traffic should use service-role serverless APIs; RLS is defence-in-depth
-- against direct PostgREST access with the anon/authenticated keys.

CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA extensions;

CREATE TYPE public.idea_status AS ENUM (
  'exploring',
  'gaining_interest',
  'planning',
  'announced',
  'completed',
  'archived'
);

CREATE TYPE public.partner_enquiry_status AS ENUM (
  'new',
  'reviewed',
  'archived'
);

CREATE TYPE public.collaboration_type AS ENUM (
  'host',
  'instructor',
  'venue',
  'club',
  'sponsor',
  'idea',
  'other'
);

CREATE TYPE public.suggestion_status AS ENUM (
  'unreviewed',
  'reviewed',
  'archived'
);

CREATE TYPE public.confirmed_experience_status AS ENUM (
  'announced',
  'completed',
  'cancelled'
);

CREATE TYPE public.registration_intent AS ENUM (
  'join',
  'update_interests'
);

CREATE TABLE public.experience_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.experience_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_description text NOT NULL,
  category_id uuid REFERENCES public.experience_categories (id) ON DELETE SET NULL,
  status public.idea_status NOT NULL DEFAULT 'exploring',
  icon_key text NOT NULL DEFAULT 'spark',
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.confirmed_experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  status public.confirmed_experience_status NOT NULL DEFAULT 'announced',
  starts_at timestamptz,
  venue text,
  summary text NOT NULL DEFAULT '',
  booking_url text,
  idea_id uuid REFERENCES public.experience_ideas (id) ON DELETE SET NULL,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.experience_ideas
  ADD COLUMN confirmed_experience_id uuid REFERENCES public.confirmed_experiences (id) ON DELETE SET NULL;

CREATE TABLE public.past_experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  occurred_on date NOT NULL,
  venue text NOT NULL,
  summary text NOT NULL,
  attendee_note text,
  ticket_note text,
  image_url text,
  admin_notes text,
  linked_idea_id uuid REFERENCES public.experience_ideas (id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email extensions.citext NOT NULL UNIQUE,
  first_name text NOT NULL,
  marketing_consent boolean NOT NULL DEFAULT false,
  consent_version text NOT NULL DEFAULT 'experiences-v1',
  consent_at timestamptz,
  email_verified_at timestamptz,
  source text NOT NULL DEFAULT 'experiences',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT subscribers_verified_requires_consent CHECK (
    email_verified_at IS NULL OR marketing_consent = true
  )
);

CREATE TABLE public.subscriber_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid NOT NULL REFERENCES public.subscribers (id) ON DELETE CASCADE,
  idea_id uuid NOT NULL REFERENCES public.experience_ideas (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subscriber_id, idea_id)
);

CREATE TABLE public.registration_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email extensions.citext NOT NULL,
  first_name text NOT NULL,
  marketing_consent boolean NOT NULL DEFAULT false,
  consent_version text NOT NULL DEFAULT 'experiences-v1',
  intent public.registration_intent NOT NULL,
  idea_ids uuid[] NOT NULL DEFAULT '{}',
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.interest_manage_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid NOT NULL REFERENCES public.subscribers (id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.partner_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email extensions.citext NOT NULL,
  organisation text,
  collaboration_type public.collaboration_type NOT NULL DEFAULT 'other',
  message text NOT NULL,
  links text,
  status public.partner_enquiry_status NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.activity_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email extensions.citext,
  suggestion text NOT NULL,
  status public.suggestion_status NOT NULL DEFAULT 'unreviewed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admin_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email extensions.citext NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.rate_limit_buckets (
  bucket_key text PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  hit_count integer NOT NULL DEFAULT 0
);

CREATE INDEX subscriber_interests_idea_id_idx ON public.subscriber_interests (idea_id);
CREATE INDEX subscriber_interests_subscriber_id_idx ON public.subscriber_interests (subscriber_id);
CREATE INDEX experience_ideas_status_published_idx ON public.experience_ideas (status, is_published);
CREATE INDEX past_experiences_occurred_on_idx ON public.past_experiences (occurred_on DESC);
CREATE INDEX registration_requests_email_idx ON public.registration_requests (email);
CREATE INDEX registration_requests_expires_at_idx ON public.registration_requests (expires_at);
CREATE INDEX interest_manage_tokens_subscriber_id_idx ON public.interest_manage_tokens (subscriber_id);
CREATE INDEX partner_enquiries_status_idx ON public.partner_enquiries (status, created_at DESC);
CREATE INDEX activity_suggestions_status_idx ON public.activity_suggestions (status, created_at DESC);
CREATE INDEX subscribers_created_at_idx ON public.subscribers (created_at DESC);

-- At most one open (unconsumed) registration request per email.
CREATE UNIQUE INDEX registration_requests_one_open_per_email_idx
  ON public.registration_requests (email)
  WHERE consumed_at IS NULL;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER experience_ideas_set_updated_at
  BEFORE UPDATE ON public.experience_ideas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER past_experiences_set_updated_at
  BEFORE UPDATE ON public.past_experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER confirmed_experiences_set_updated_at
  BEFORE UPDATE ON public.confirmed_experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER subscribers_set_updated_at
  BEFORE UPDATE ON public.subscribers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_experiences_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    WHERE ap.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_experiences_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_experiences_admin() TO authenticated;

-- Aggregate popularity only. SECURITY DEFINER so counts work without exposing
-- subscriber rows to anon/authenticated callers.
CREATE OR REPLACE FUNCTION public.public_idea_interest_signals()
RETURNS TABLE (
  idea_id uuid,
  slug text,
  popularity text,
  interest_count integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.id AS idea_id,
    i.slug,
    CASE
      WHEN COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL) >= 20 THEN 'high'
      WHEN COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL) >= 8 THEN 'growing'
      WHEN COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL) >= 1 THEN 'early'
      ELSE 'new'
    END AS popularity,
    CASE
      WHEN COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL) >= 20
        THEN COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL)::integer
      ELSE NULL
    END AS interest_count
  FROM public.experience_ideas i
  LEFT JOIN public.subscriber_interests si ON si.idea_id = i.id
  LEFT JOIN public.subscribers s ON s.id = si.subscriber_id
  WHERE i.is_published = true
  GROUP BY i.id, i.slug;
$$;

REVOKE ALL ON FUNCTION public.public_idea_interest_signals() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_idea_interest_signals() TO anon, authenticated, service_role;

CREATE OR REPLACE VIEW public.idea_interest_stats
WITH (security_invoker = true)
AS
SELECT
  i.id AS idea_id,
  i.slug,
  i.name,
  i.status,
  i.is_published,
  COUNT(si.id) FILTER (WHERE s.email_verified_at IS NOT NULL)::integer AS interest_count
FROM public.experience_ideas i
LEFT JOIN public.subscriber_interests si ON si.idea_id = i.id
LEFT JOIN public.subscribers s ON s.id = si.subscriber_id
GROUP BY i.id, i.slug, i.name, i.status, i.is_published;

-- Create a registration request after superseding any open request for the email.
CREATE OR REPLACE FUNCTION public.create_registration_request(
  p_email text,
  p_first_name text,
  p_marketing_consent boolean,
  p_consent_version text,
  p_intent public.registration_intent,
  p_idea_ids uuid[],
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  UPDATE public.registration_requests
  SET consumed_at = now()
  WHERE email = lower(p_email)::extensions.citext
    AND consumed_at IS NULL;

  INSERT INTO public.registration_requests (
    email,
    first_name,
    marketing_consent,
    consent_version,
    intent,
    idea_ids,
    token_hash,
    expires_at
  )
  VALUES (
    lower(p_email)::extensions.citext,
    p_first_name,
    p_marketing_consent,
    p_consent_version,
    p_intent,
    COALESCE(p_idea_ids, '{}'::uuid[]),
    p_token_hash,
    p_expires_at
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_registration_request(
  text, text, boolean, text, public.registration_intent, uuid[], text, timestamptz
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_registration_request(
  text, text, boolean, text, public.registration_intent, uuid[], text, timestamptz
) TO service_role;

-- Atomically confirm a registration token, replace interests, and issue a manage token.
CREATE OR REPLACE FUNCTION public.confirm_registration_request(
  p_token_hash text,
  p_manage_token_hash text,
  p_manage_expires_at timestamptz
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.registration_requests%ROWTYPE;
  v_subscriber public.subscribers%ROWTYPE;
  v_interest_count integer := 0;
BEGIN
  UPDATE public.registration_requests
  SET consumed_at = now()
  WHERE token_hash = p_token_hash
    AND consumed_at IS NULL
    AND expires_at > now()
  RETURNING * INTO v_request;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  INSERT INTO public.subscribers AS s (
    email,
    first_name,
    marketing_consent,
    consent_version,
    consent_at,
    email_verified_at,
    source,
    updated_at
  )
  VALUES (
    v_request.email,
    v_request.first_name,
    v_request.marketing_consent,
    v_request.consent_version,
    now(),
    now(),
    'experiences',
    now()
  )
  ON CONFLICT (email) DO UPDATE
  SET
    first_name = EXCLUDED.first_name,
    marketing_consent = EXCLUDED.marketing_consent,
    consent_version = EXCLUDED.consent_version,
    consent_at = EXCLUDED.consent_at,
    email_verified_at = COALESCE(s.email_verified_at, EXCLUDED.email_verified_at),
    updated_at = now()
  RETURNING * INTO v_subscriber;

  DELETE FROM public.subscriber_interests
  WHERE subscriber_id = v_subscriber.id;

  IF v_request.idea_ids IS NOT NULL AND cardinality(v_request.idea_ids) > 0 THEN
    INSERT INTO public.subscriber_interests (subscriber_id, idea_id)
    SELECT DISTINCT v_subscriber.id, i.id
    FROM unnest(v_request.idea_ids) AS idea_ref(id)
    INNER JOIN public.experience_ideas i
      ON i.id = idea_ref.id
     AND i.is_published = true
    ON CONFLICT (subscriber_id, idea_id) DO NOTHING;
  END IF;

  SELECT COUNT(*)::integer INTO v_interest_count
  FROM public.subscriber_interests
  WHERE subscriber_id = v_subscriber.id;

  INSERT INTO public.interest_manage_tokens (
    subscriber_id,
    token_hash,
    expires_at
  )
  VALUES (
    v_subscriber.id,
    p_manage_token_hash,
    p_manage_expires_at
  );

  RETURN jsonb_build_object(
    'ok', true,
    'subscriber_id', v_subscriber.id,
    'first_name', v_subscriber.first_name,
    'email', v_subscriber.email,
    'intent', v_request.intent,
    'interest_count', v_interest_count
  );
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_registration_request(text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.confirm_registration_request(text, text, timestamptz) TO service_role;

-- Atomically consume a manage token and replace the subscriber's interests.
CREATE OR REPLACE FUNCTION public.apply_interest_manage_update(
  p_token_hash text,
  p_idea_ids uuid[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_token public.interest_manage_tokens%ROWTYPE;
  v_idea_id uuid;
  v_valid_count integer;
BEGIN
  UPDATE public.interest_manage_tokens
  SET used_at = now()
  WHERE token_hash = p_token_hash
    AND used_at IS NULL
    AND expires_at > now()
  RETURNING * INTO v_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  IF p_idea_ids IS NOT NULL AND cardinality(p_idea_ids) > 0 THEN
    SELECT COUNT(*)::integer INTO v_valid_count
    FROM public.experience_ideas
    WHERE id = ANY (p_idea_ids)
      AND is_published = true;

    IF v_valid_count <> cardinality(p_idea_ids) THEN
      RAISE EXCEPTION 'invalid_idea_ids' USING ERRCODE = '22023';
    END IF;
  END IF;

  DELETE FROM public.subscriber_interests
  WHERE subscriber_id = v_token.subscriber_id;

  IF p_idea_ids IS NOT NULL THEN
    FOREACH v_idea_id IN ARRAY p_idea_ids LOOP
      INSERT INTO public.subscriber_interests (subscriber_id, idea_id)
      VALUES (v_token.subscriber_id, v_idea_id)
      ON CONFLICT (subscriber_id, idea_id) DO NOTHING;
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'subscriber_id', v_token.subscriber_id,
    'interest_count', COALESCE(cardinality(p_idea_ids), 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.apply_interest_manage_update(text, uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.apply_interest_manage_update(text, uuid[]) TO service_role;

ALTER TABLE public.experience_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confirmed_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.past_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriber_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interest_manage_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_buckets ENABLE ROW LEVEL SECURITY;

-- Least-privilege table grants (defence in depth beyond RLS).
REVOKE ALL ON TABLE public.experience_categories FROM anon, authenticated;
REVOKE ALL ON TABLE public.experience_ideas FROM anon, authenticated;
REVOKE ALL ON TABLE public.confirmed_experiences FROM anon, authenticated;
REVOKE ALL ON TABLE public.past_experiences FROM anon, authenticated;
REVOKE ALL ON TABLE public.subscribers FROM anon, authenticated;
REVOKE ALL ON TABLE public.subscriber_interests FROM anon, authenticated;
REVOKE ALL ON TABLE public.registration_requests FROM anon, authenticated;
REVOKE ALL ON TABLE public.interest_manage_tokens FROM anon, authenticated;
REVOKE ALL ON TABLE public.partner_enquiries FROM anon, authenticated;
REVOKE ALL ON TABLE public.activity_suggestions FROM anon, authenticated;
REVOKE ALL ON TABLE public.admin_profiles FROM anon, authenticated;
REVOKE ALL ON TABLE public.rate_limit_buckets FROM anon, authenticated;

GRANT SELECT ON TABLE public.experience_categories TO anon, authenticated;
GRANT SELECT ON TABLE public.experience_ideas TO anon, authenticated;
GRANT SELECT ON TABLE public.confirmed_experiences TO anon, authenticated;
-- Intentionally omit admin_notes from public/authenticated column grants.
GRANT SELECT (
  id,
  slug,
  title,
  occurred_on,
  venue,
  summary,
  attendee_note,
  ticket_note,
  image_url,
  linked_idea_id,
  sort_order,
  is_published,
  created_at,
  updated_at
) ON TABLE public.past_experiences TO anon, authenticated;

GRANT SELECT, UPDATE ON TABLE public.subscribers TO authenticated;
GRANT SELECT ON TABLE public.subscriber_interests TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.partner_enquiries TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.activity_suggestions TO authenticated;
GRANT ALL ON TABLE public.experience_categories TO authenticated;
GRANT ALL ON TABLE public.experience_ideas TO authenticated;
GRANT ALL ON TABLE public.confirmed_experiences TO authenticated;
-- Keep admin_notes off authenticated/anon; admin APIs use the service role.
GRANT INSERT, UPDATE, DELETE ON TABLE public.past_experiences TO authenticated;
GRANT SELECT ON TABLE public.admin_profiles TO authenticated;

CREATE POLICY categories_public_read ON public.experience_categories
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY categories_admin_all ON public.experience_categories
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY ideas_public_read ON public.experience_ideas
  FOR SELECT TO anon, authenticated
  USING (is_published = true);

CREATE POLICY ideas_admin_all ON public.experience_ideas
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY past_public_read ON public.past_experiences
  FOR SELECT TO anon, authenticated
  USING (is_published = true);

CREATE POLICY past_admin_all ON public.past_experiences
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY confirmed_public_read ON public.confirmed_experiences
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND status = 'announced');

CREATE POLICY confirmed_admin_all ON public.confirmed_experiences
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY subscribers_admin_select ON public.subscribers
  FOR SELECT TO authenticated
  USING (public.is_experiences_admin());

CREATE POLICY subscribers_admin_update ON public.subscribers
  FOR UPDATE TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY interests_admin_select ON public.subscriber_interests
  FOR SELECT TO authenticated
  USING (public.is_experiences_admin());

CREATE POLICY partner_admin_all ON public.partner_enquiries
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY suggestions_admin_all ON public.activity_suggestions
  FOR ALL TO authenticated
  USING (public.is_experiences_admin())
  WITH CHECK (public.is_experiences_admin());

CREATE POLICY admin_profiles_self_or_admin ON public.admin_profiles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_experiences_admin());

-- No anon/authenticated policies for registration_requests, tokens, rate limits:
-- service role / SECURITY DEFINER RPCs only.

GRANT SELECT ON public.idea_interest_stats TO authenticated;

INSERT INTO public.experience_categories (slug, name, sort_order) VALUES
  ('food-drink', 'Food & drink', 10),
  ('movement', 'Movement', 20),
  ('social', 'Social', 30),
  ('creative', 'Creative', 40),
  ('outdoors', 'Outdoors', 50),
  ('sport', 'Sport', 60);

INSERT INTO public.experience_ideas (slug, name, short_description, category_id, status, icon_key, sort_order) VALUES
  (
    'dinner-club',
    'Dinner Club',
    'Small-table dinners at local venues — conversation first, no awkward icebreakers required.',
    (SELECT id FROM public.experience_categories WHERE slug = 'food-drink'),
    'gaining_interest',
    'utensils',
    10
  ),
  (
    'run-walk-club',
    'Social run or walking club',
    'Easy-paced runs and walks around Newcastle with room to chat afterwards.',
    (SELECT id FROM public.experience_categories WHERE slug = 'movement'),
    'exploring',
    'footprints',
    20
  ),
  (
    'pickleball',
    'Pickleball socials',
    'Casual courts, mixed abilities, and a post-game drink if you fancy it.',
    (SELECT id FROM public.experience_categories WHERE slug = 'sport'),
    'exploring',
    'circle',
    30
  ),
  (
    'social-sport',
    'Social sport',
    'Low-pressure team games and active meetups that put fun ahead of competition.',
    (SELECT id FROM public.experience_categories WHERE slug = 'sport'),
    'exploring',
    'users',
    40
  ),
  (
    'coffee-meetups',
    'Coffee meetups',
    'Morning catch-ups at independent cafes — bring yourself, leave with a few new faces.',
    (SELECT id FROM public.experience_categories WHERE slug = 'social'),
    'exploring',
    'coffee',
    50
  ),
  (
    'creative-workshops',
    'Creative workshops',
    'Hands-on sessions with local makers — pottery, print, photo and more.',
    (SELECT id FROM public.experience_categories WHERE slug = 'creative'),
    'exploring',
    'palette',
    60
  ),
  (
    'hiking-outdoors',
    'Hiking and outdoor adventures',
    'Coastal walks, bush tracks and day adventures worth getting outside for.',
    (SELECT id FROM public.experience_categories WHERE slug = 'outdoors'),
    'exploring',
    'mountain',
    70
  ),
  (
    'cooking',
    'Cooking experiences',
    'Cook together, eat together — classes and shared kitchen nights with local hosts.',
    (SELECT id FROM public.experience_categories WHERE slug = 'food-drink'),
    'exploring',
    'chef',
    80
  ),
  (
    'singles',
    'Singles events',
    'Social nights for singles who want good company without the dating-app energy.',
    (SELECT id FROM public.experience_categories WHERE slug = 'social'),
    'exploring',
    'heart',
    90
  ),
  (
    'trivia-socials',
    'Trivia and social gatherings',
    'Pub trivia, low-key nights out and gatherings that are easy to show up to alone.',
    (SELECT id FROM public.experience_categories WHERE slug = 'social'),
    'exploring',
    'mic',
    100
  );

INSERT INTO public.past_experiences (
  slug, title, occurred_on, venue, summary, attendee_note, ticket_note, image_url, admin_notes, linked_idea_id, sort_order
) VALUES
  (
    'beachside-pilates-2026',
    'Beachside Pilates',
    '2026-01-17',
    'Dixon Park, Newcastle',
    'An outdoor Pilates session by the beach — movement, sea air and a simple reason to get outside.',
    NULL,
    'Tickets were approximately $30–$35.',
    NULL,
    'Instructor cost was $300. Attendance figure not confirmed — do not invent.',
    NULL,
    10
  ),
  (
    'dinner-club-april-9-2026',
    'Dinner Club',
    '2026-04-09',
    'Parry St Garage, Newcastle',
    'A curated social dinner bringing locals together over a shared table.',
    'Approximately 30 seats.',
    NULL,
    '/venue/venue-dining.png',
    NULL,
    (SELECT id FROM public.experience_ideas WHERE slug = 'dinner-club'),
    20
  ),
  (
    'trivia-night-modus-2026',
    'Newcastle Digest Trivia Night',
    '2026-07-30',
    'Modus Merewether',
    'A community trivia night organised by Newcastle Digest — tables full, questions flying, locals mixing.',
    'Approximately 35 attendees.',
    NULL,
    NULL,
    NULL,
    (SELECT id FROM public.experience_ideas WHERE slug = 'trivia-socials'),
    30
  );
