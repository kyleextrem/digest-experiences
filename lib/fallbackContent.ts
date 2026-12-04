import type { ExperienceIdea, PastExperience } from './types';
import { listPastRecaps, recapToListItem } from './pastRecaps';

/** Used only when the ideas API is unavailable (local preview before Supabase is wired). */
export const FALLBACK_IDEAS: ExperienceIdea[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    slug: 'dinner-club',
    name: 'Dinner Club',
    short_description:
      'Small-table dinners at local venues. Conversation first — most people come alone.',
    status: 'gaining_interest',
    icon_key: 'utensils',
    popularity: 'early',
    category: { id: 'c1', slug: 'food-drink', name: 'Food & drink' },
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    slug: 'run-walk-club',
    name: 'Social run or walking club',
    short_description: 'Easy-paced runs and walks around Newcastle with room to chat afterwards.',
    status: 'exploring',
    icon_key: 'footprints',
    popularity: 'new',
    category: { id: 'c2', slug: 'movement', name: 'Movement' },
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    slug: 'pickleball',
    name: 'Pickleball socials',
    short_description: 'Casual courts, mixed abilities, and a post-game drink if you fancy it.',
    status: 'exploring',
    icon_key: 'circle',
    popularity: 'new',
    category: { id: 'c3', slug: 'sport', name: 'Sport' },
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    slug: 'social-sport',
    name: 'Social sport',
    short_description: 'Low-pressure team games and active meetups that put fun ahead of competition.',
    status: 'exploring',
    icon_key: 'users',
    popularity: 'new',
    category: { id: 'c3', slug: 'sport', name: 'Sport' },
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    slug: 'coffee-meetups',
    name: 'Coffee experiences',
    short_description:
      'Cafe meetups, roasting and tasting sessions, and other coffee ideas worth turning up for.',
    status: 'exploring',
    icon_key: 'coffee',
    popularity: 'new',
    category: { id: 'c4', slug: 'social', name: 'Social' },
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    slug: 'creative-workshops',
    name: 'Creative workshops',
    short_description:
      'Hands-on sessions with local makers — pottery, candle making, floristry, print, photo and more.',
    status: 'exploring',
    icon_key: 'palette',
    popularity: 'new',
    category: { id: 'c5', slug: 'creative', name: 'Creative' },
  },
  {
    id: '00000000-0000-4000-8000-000000000007',
    slug: 'hiking-outdoors',
    name: 'Hiking and outdoor adventures',
    short_description: 'Coastal walks, bush tracks and day adventures worth getting outside for.',
    status: 'exploring',
    icon_key: 'mountain',
    popularity: 'new',
    category: { id: 'c6', slug: 'outdoors', name: 'Outdoors' },
  },
  {
    id: '00000000-0000-4000-8000-000000000008',
    slug: 'cooking',
    name: 'Cooking experiences',
    short_description:
      'Cooking workshops, shared kitchen nights, bakery tours and other food ideas with local hosts.',
    status: 'exploring',
    icon_key: 'chef',
    popularity: 'new',
    category: { id: 'c1', slug: 'food-drink', name: 'Food & drink' },
  },
  {
    id: '00000000-0000-4000-8000-000000000009',
    slug: 'singles',
    name: 'Singles events',
    short_description: 'Social nights for singles who want good company without the dating-app energy.',
    status: 'exploring',
    icon_key: 'heart',
    popularity: 'new',
    category: { id: 'c4', slug: 'social', name: 'Social' },
  },
  {
    id: '00000000-0000-4000-8000-000000000010',
    slug: 'trivia-socials',
    name: 'Trivia and social gatherings',
    short_description: 'Pub trivia, low-key nights out and gatherings that are easy to show up to alone.',
    status: 'exploring',
    icon_key: 'mic',
    popularity: 'new',
    category: { id: 'c4', slug: 'social', name: 'Social' },
  },
];

export const FALLBACK_PAST: PastExperience[] = listPastRecaps().map(recapToListItem);
