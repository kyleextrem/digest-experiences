/**
 * Isolated fixtures for offline/admin tooling experiments only.
 * Not imported by public routes. Do not enable on the live website.
 */
import type { ConfirmedExperience } from './types';

export function demoFixturesEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_DEMO_FIXTURES === 'true';
}

export const DEMO_PARTNER = {
  id: 'demo-partner-roastery',
  slug: 'harbour-roastery-demo',
  display_name: 'Harbour Roastery',
  business_name: 'Harbour Roastery (demo)',
  logo_url: null,
  website_url: 'https://www.newcastledigest.com',
  public_description:
    'An independent Newcastle roastery. Demo partner record for local previews only — not a live collaboration.',
};

export const DEMO_EXPERIENCES: ConfirmedExperience[] = [
  {
    id: 'demo-exp-coffee-tasting',
    slug: 'demo-coffee-tasting-february',
    title: 'Coffee roasting & tasting',
    status: 'bookable',
    starts_at: '2027-02-21T10:00:00+11:00',
    ends_at: '2027-02-21T12:00:00+11:00',
    duration_minutes: 120,
    venue: 'Harbour Roastery, Newcastle',
    summary: 'A hands-on roasting and tasting session with a local roastery.',
    intro:
      'Spend a morning behind the scenes — roast, cup and talk coffee with people who care about the craft.',
    body: [
      'This is a curated Newcastle Digest Experiences session delivered with a local partner. You will roast a small batch, taste alongside others, and leave with a clearer sense of what you like in the cup.',
      'Tickets are sold through Humanitix. Registering interest on Explore is separate from booking a seat.',
    ],
    experience_type: 'Workshop',
    delivery_type: 'collaborative',
    partner: DEMO_PARTNER,
    hero_image_url: '/social-group.jpg',
    ticket_price_cents: 6500,
    currency: 'AUD',
    capacity: 16,
    whats_included: ['Guided roast', 'Tasting flight', 'Take-home beans'],
    what_to_expect: [
      'Small group, conversational pace',
      'Standing and light walking around the roastery',
      'About two hours including tasting',
    ],
    accessibility_notes: 'Ground-floor venue. Please tell us about access needs when booking.',
    age_restriction: '16+',
    what_to_bring: ['Closed-toe shoes', 'An appetite for coffee'],
    booking_url: 'https://events.humanitix.com/',
    booking_provider: 'humanitix',
    booking_conditions: 'Tickets are managed by Humanitix. Refunds follow the ticket page terms.',
    faqs: [
      {
        question: 'Is this the same as joining the coffee waitlist?',
        answer:
          'No. The waitlist captures ongoing interest. This page is for a specific dated session with tickets.',
      },
    ],
    idea_id: '00000000-0000-4000-8000-000000000005',
    idea: {
      id: '00000000-0000-4000-8000-000000000005',
      slug: 'coffee-meetups',
      name: 'Coffee meetups',
    },
    seo_title: 'Coffee roasting & tasting | Newcastle Digest Experiences',
    seo_description: 'A collaborative roasting and tasting session for Newcastle locals.',
    is_published: true,
  },
  {
    id: 'demo-exp-coming-soon',
    slug: 'demo-pottery-coming-soon',
    title: 'Pottery evening',
    status: 'coming_soon',
    starts_at: '2027-03-14T18:00:00+11:00',
    venue: 'Newcastle studio (TBC)',
    summary: 'An evening at the wheel with a local pottery studio.',
    intro: 'Details and tickets will open soon. Join the creative workshops waitlist to hear first.',
    experience_type: 'Workshop',
    delivery_type: 'collaborative',
    hero_image_url: '/social-group.jpg',
    ticket_price_cents: 8500,
    currency: 'AUD',
    booking_provider: 'none',
    idea: { id: '00000000-0000-4000-8000-000000000006', slug: 'creative-workshops', name: 'Creative workshops' },
    is_published: true,
  },
  {
    id: 'demo-exp-sold-out',
    slug: 'demo-candle-making-sold-out',
    title: 'Candle making workshop',
    status: 'sold_out',
    starts_at: '2027-01-18T14:00:00+11:00',
    venue: 'Newcastle',
    summary: 'A sold-out collaborative candle making session.',
    intro: 'This session is full. Join the creative workshops waitlist for future dates.',
    experience_type: 'Workshop',
    delivery_type: 'collaborative',
    hero_image_url: '/social-group.jpg',
    ticket_price_cents: 7500,
    currency: 'AUD',
    booking_provider: 'humanitix',
    booking_url: 'https://events.humanitix.com/',
    is_published: true,
  },
  {
    id: 'demo-exp-completed',
    slug: 'demo-floristry-completed',
    title: 'Floristry afternoon',
    status: 'completed',
    starts_at: '2026-11-08T13:00:00+11:00',
    venue: 'Newcastle',
    summary: 'A completed collaborative floristry workshop.',
    intro: 'This session has finished. Watch this space for a recap and future dates.',
    experience_type: 'Workshop',
    delivery_type: 'collaborative',
    hero_image_url: '/social-group.jpg',
    ticket_price_cents: 9000,
    currency: 'AUD',
    booking_provider: 'humanitix',
    is_published: true,
  },
];

export function getDemoExperience(slug: string): ConfirmedExperience | undefined {
  return DEMO_EXPERIENCES.find((experience) => experience.slug === slug);
}

export function getDemoUpcoming(): ConfirmedExperience[] {
  return DEMO_EXPERIENCES.filter((experience) =>
    ['coming_soon', 'bookable', 'sold_out', 'announced'].includes(experience.status)
  );
}
