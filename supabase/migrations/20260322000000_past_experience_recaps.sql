-- Additive: past experience editorial recap fields + cleaner public slugs.
-- Do not apply without approval.

ALTER TABLE public.past_experiences
  ADD COLUMN IF NOT EXISTS hero_image_url text,
  ADD COLUMN IF NOT EXISTS body text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS collaborators jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_label text,
  ADD COLUMN IF NOT EXISTS cta_href text,
  ADD COLUMN IF NOT EXISTS layout_key text,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS related_slugs text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.past_experiences
  DROP CONSTRAINT IF EXISTS past_experiences_layout_key_check;

ALTER TABLE public.past_experiences
  ADD CONSTRAINT past_experiences_layout_key_check
  CHECK (
    layout_key IS NULL
    OR layout_key IN ('photo-led', 'story-led', 'graphic-led')
  );

-- Public column grants (admin_notes remains service-role only).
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
  hero_image_url,
  body,
  collaborators,
  gallery,
  cta_label,
  cta_href,
  layout_key,
  seo_title,
  seo_description,
  related_slugs,
  linked_idea_id,
  sort_order,
  is_published,
  created_at,
  updated_at
) ON TABLE public.past_experiences TO anon, authenticated;

-- Rename foundation seed slugs to the public URL slugs.
UPDATE public.past_experiences
SET slug = 'dinner-club-april-2026'
WHERE slug = 'dinner-club-april-9-2026';

UPDATE public.past_experiences
SET slug = 'beachside-pilates'
WHERE slug = 'beachside-pilates-2026';

UPDATE public.past_experiences
SET slug = 'newcastle-digest-trivia-night'
WHERE slug = 'trivia-night-modus-2026';

UPDATE public.past_experiences
SET
  summary = 'Thirty locals at Parry St Garage for a shared table dinner — conversation first.',
  hero_image_url = '/venue/venue-dining.png',
  image_url = '/venue/venue-dining.png',
  layout_key = 'photo-led',
  seo_title = 'Dinner Club at Parry St Garage — 9 April 2026 | Newcastle Digest Experiences',
  seo_description = 'Recap of Newcastle Digest Dinner Club at Parry St Garage on 9 April 2026 — matched tables, about 30 seats, and what happened next.',
  body = ARRAY[
    'On 9 April 2026 we ran Dinner Club at Parry St Garage — about 30 seats, one shared evening, and a room full of people who mostly did not know each other beforehand.',
    'Before the night, everyone filled in a short personality questionnaire. We used the answers to seat people with others they might actually get along with — not a perfect science, just a better starting point than random name tags.',
    'The point was simple: help locals meet people they might click with over a proper dinner.',
    'One group of women matched at the same table hit it off straight away. They started calling themselves the Garage Girls — a nod to Parry St Garage — and kept meeting up afterwards.',
    'They also booked a table together at the next Newcastle Digest Trivia Night. That is the bit we care about: the dinner was a start, not the whole story.'
  ],
  collaborators = '[{"name":"Parry St Garage","role":"Venue"}]'::jsonb,
  gallery = '[
    {"src":"/venue/venue-interior.png","alt":"Interior of Parry St Garage during Dinner Club"},
    {"src":"/venue/venue-atmosphere.png","alt":"Evening atmosphere at Parry St Garage"}
  ]'::jsonb,
  cta_label = 'Interested in the next Dinner Club? Join the list.',
  cta_href = '/dinners',
  related_slugs = ARRAY['newcastle-digest-trivia-night', 'beachside-pilates'],
  admin_notes = COALESCE(admin_notes || E'\n', '') ||
    'PUBLICATION: Garage Girls story is written without names. Confirm permission before publishing identifiable photos or individual names.'
WHERE slug = 'dinner-club-april-2026';

UPDATE public.past_experiences
SET
  summary = 'An outdoor Pilates session by the beach — movement, sea air and a simple reason to get outside.',
  hero_image_url = '/social-group.jpg',
  image_url = '/social-group.jpg',
  layout_key = 'story-led',
  seo_title = 'Beachside Pilates at Dixon Park — 17 January 2026 | Newcastle Digest Experiences',
  seo_description = 'Recap of Newcastle Digest beachside Pilates with Toosh Pilates at Dixon Park on 17 January 2026 — high tide and all.',
  body = ARRAY[
    'On 17 January 2026 we put on beachside Pilates at Dixon Park with Toosh Pilates.',
    'The plan was to set up on the sand. The tide had other ideas — it was exceptionally high that morning — so we moved the session onto the grass instead.',
    'It still went ahead. Same instructor, same group, slightly different patch of Dixon Park. A bit of improvisation, nothing dramatic.',
    'Thank you to Toosh Pilates for running the session and rolling with the change of location.'
  ],
  collaborators = '[{"name":"Toosh Pilates","role":"Instructor"}]'::jsonb,
  gallery = '[]'::jsonb,
  cta_label = 'Keen for more activities like this? Tell us what you''d join.',
  cta_href = '/explore',
  related_slugs = ARRAY['dinner-club-april-2026', 'newcastle-digest-trivia-night'],
  admin_notes = COALESCE(admin_notes, 'Instructor cost was $300. Attendance figure not confirmed — do not invent.')
WHERE slug = 'beachside-pilates';

UPDATE public.past_experiences
SET
  summary = 'A community trivia night at Modus Merewether — Newcastle questions, general knowledge, and a few prizes.',
  hero_image_url = NULL,
  image_url = NULL,
  layout_key = 'graphic-led',
  seo_title = 'Newcastle Digest Trivia Night — 30 July 2026 | Newcastle Digest Experiences',
  seo_description = 'Recap of Newcastle Digest Trivia Night at Modus Merewether on 30 July 2026 — about 35 attendees, local questions and prizes.',
  body = ARRAY[
    'On 30 July 2026 we hosted trivia at Modus Merewether. Around 35 people turned up for a mix of Newcastle-related questions and general knowledge, with prizes on the line.',
    'It was a straightforward community night — tables, questions, a bit of friendly competition, and a room that felt easy to walk into alone.',
    'A few familiar faces from Dinner Club were there too, including members of the Garage Girls group, who came along together. Nice to see people coming back for a second night.'
  ],
  collaborators = '[{"name":"Modus Merewether","role":"Venue"}]'::jsonb,
  gallery = '[]'::jsonb,
  cta_label = 'Want to come along next time? Join the Experiences list.',
  cta_href = '/get-involved',
  related_slugs = ARRAY['dinner-club-april-2026', 'beachside-pilates'],
  attendee_note = 'Approximately 35 attendees.'
WHERE slug = 'newcastle-digest-trivia-night';
