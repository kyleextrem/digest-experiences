/** Public past-experience slugs and aliases from older seed data. */

export const PAST_PUBLIC_SLUGS = [
  'beachside-pilates',
  'dinner-club-april-2026',
  'newcastle-digest-trivia-night',
];

export const PAST_SLUG_ALIASES = {
  'dinner-club-april-9-2026': 'dinner-club-april-2026',
  'trivia-night-modus-2026': 'newcastle-digest-trivia-night',
  'beachside-pilates-2026': 'beachside-pilates',
};

export function resolvePastSlug(slug) {
  return PAST_SLUG_ALIASES[slug] || slug;
}
