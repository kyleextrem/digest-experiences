-- Move Garage Girls plus Lucy photo from Trivia Night to Dinner Club recap.

UPDATE public.past_experiences
SET
  gallery = '[
    {
      "src": "/past/garage-girls-modus.jpg",
      "alt": "The Garage Girls plus Lucy",
      "caption": "The Garage Girls plus Lucy"
    },
    {
      "src": "/venue/venue-interior.png",
      "alt": "Interior of Parry St Garage during Dinner Club"
    },
    {
      "src": "/venue/venue-atmosphere.png",
      "alt": "Evening atmosphere at Parry St Garage"
    }
  ]'::jsonb,
  approval_notes = 'Garage Girls plus Lucy group photo on Dinner Club recap. Do not add further names without confirmation.'
WHERE slug = 'dinner-club-april-2026';

UPDATE public.past_experiences
SET
  gallery = '[]'::jsonb
WHERE slug = 'newcastle-digest-trivia-night';
