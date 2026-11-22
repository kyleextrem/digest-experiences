-- Additive: genuine Trivia Night photography (Modus venue + Garage Girls).
-- Do not apply without approval.

UPDATE public.past_experiences
SET
  layout_key = 'photo-led',
  hero_image_url = '/past/modus-merewether.jpg',
  image_url = '/past/modus-merewether.jpg',
  gallery = '[
    {
      "src": "/past/garage-girls-modus.jpg",
      "alt": "The Garage Girls plus Lucy at Newcastle Digest Trivia Night",
      "caption": "The Garage Girls plus Lucy — back again after Dinner Club"
    }
  ]'::jsonb
WHERE slug = 'newcastle-digest-trivia-night';
