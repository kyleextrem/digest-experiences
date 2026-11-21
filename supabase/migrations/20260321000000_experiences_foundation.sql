-- Newcastle Digest Experiences foundation
-- Additive only. Do not apply to production without explicit approval.

CREATE EXTENSION IF NOT EXISTS citext;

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
  email citext NOT NULL UNIQUE,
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
  email citext NOT NULL,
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
  email citext NOT NULL,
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
  email citext,
  suggestion text NOT NULL,
  status public.suggestion_status NOT NULL DEFAULT 'unreviewed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admin_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email citext NOT NULL UNIQUE,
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
CREATE INDEX partner_enquiries_status_idx ON public.partner_enquiries (status, created_at DESC);
CREATE INDEX activity_suggestions_status_idx ON public.activity_suggestions (status, created_at DESC);
CREATE INDEX subscribers_created_at_idx ON public.subscribers (created_at DESC);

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

CREATE OR REPLACE VIEW public.idea_interest_stats
WITH (security_invoker = true)
AS
SELECT
  i.id AS idea_id,
  i.slug,
  i.name,
  i.status,
  i.is_published,
  COUNT(si.id)::integer AS interest_count
FROM public.experience_ideas i
LEFT JOIN public.subscriber_interests si ON si.idea_id = i.id
LEFT JOIN public.subscribers s
  ON s.id = si.subscriber_id
 AND s.email_verified_at IS NOT NULL
GROUP BY i.id, i.slug, i.name, i.status, i.is_published;

CREATE OR REPLACE VIEW public.public_idea_interest_signals
WITH (security_invoker = true)
AS
SELECT
  idea_id,
  slug,
  CASE
    WHEN interest_count >= 20 THEN 'high'
    WHEN interest_count >= 8 THEN 'growing'
    WHEN interest_count >= 1 THEN 'early'
    ELSE 'new'
  END AS popularity,
  CASE
    WHEN interest_count >= 20 THEN interest_count
    ELSE NULL
  END AS interest_count
FROM public.idea_interest_stats
WHERE is_published = true;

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
-- service role only via API.

GRANT SELECT ON public.idea_interest_stats TO authenticated;
GRANT SELECT ON public.public_idea_interest_signals TO anon, authenticated;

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
