import type { PastExperience, PastExperienceRecap } from './types';
import { resolvePastSlug as resolveAlias } from './pastSlugMap.js';

/**
 * Editorial recaps for past Experiences.
 * Works as the SPA source of truth until Supabase recap columns are applied.
 * Add new entries here (and via migration) when future nights wrap up.
 */
export const PAST_RECAPS: PastExperienceRecap[] = [
  {
    slug: 'dinner-club-april-2026',
    title: 'Dinner Club',
    occurredOn: '2026-04-09',
    venue: 'Parry St Garage, Newcastle',
    summary: 'Thirty locals at Parry St Garage for a shared table dinner — conversation first.',
    attendeeNote: 'Approximately 30 seats.',
    layout: 'photo-led',
    seoTitle: 'Dinner Club at Parry St Garage — 9 April 2026 | Newcastle Digest Experiences',
    seoDescription:
      'Recap of Newcastle Digest Dinner Club at Parry St Garage on 9 April 2026 — matched tables, about 30 seats, and what happened next.',
    hero: {
      src: '/venue/venue-dining.png',
      alt: 'Shared dining table set for Dinner Club at Parry St Garage',
      caption: 'Parry St Garage, Newcastle',
    },
    gallery: [
      {
        src: '/venue/venue-interior.png',
        alt: 'Interior of Parry St Garage during Dinner Club',
      },
      {
        src: '/venue/venue-atmosphere.png',
        alt: 'Evening atmosphere at Parry St Garage',
      },
    ],
    body: [
      'On 9 April 2026 we ran Dinner Club at Parry St Garage — about 30 seats, one shared evening, and a room full of people who mostly did not know each other beforehand.',
      'Before the night, everyone filled in a short personality questionnaire. We used the answers to seat people with others they might actually get along with — not a perfect science, just a better starting point than random name tags.',
      'The point was simple: help locals meet people they might click with over a proper dinner.',
    ],
    details: [
      'One group of women matched at the same table hit it off straight away. They started calling themselves the Garage Girls — a nod to Parry St Garage — and kept meeting up afterwards.',
      'They also booked a table together at the next Newcastle Digest Trivia Night. That is the bit we care about: the dinner was a start, not the whole story.',
    ],
    collaborators: [{ name: 'Parry St Garage', role: 'Venue' }],
    cta: {
      label: 'Interested in the next Dinner Club? Join the list.',
      href: '/dinners',
      supporting: 'Dinner Club has its own notify list — separate from general Experiences updates.',
    },
    relatedSlugs: ['newcastle-digest-trivia-night', 'beachside-pilates'],
    approvalNotes: [
      'Garage Girls story included without naming individuals. Group photo supplied for Trivia Night recap — do not add names without confirmation.',
    ],
  },
  {
    slug: 'beachside-pilates',
    title: 'Beachside Pilates',
    occurredOn: '2026-01-17',
    venue: 'Dixon Park, Newcastle',
    summary:
      'An outdoor Pilates session by the beach — movement, sea air and a simple reason to get outside.',
    ticketNote: 'Tickets were approximately $30–$35.',
    layout: 'story-led',
    seoTitle: 'Beachside Pilates at Dixon Park — 17 January 2026 | Newcastle Digest Experiences',
    seoDescription:
      'Recap of Newcastle Digest beachside Pilates with Toosh Pilates at Dixon Park on 17 January 2026 — high tide and all.',
    hero: {
      src: '/social-group.jpg',
      alt: 'Group at Newcastle Digest beachside Pilates at Dixon Park',
      caption: 'Dixon Park, after the session',
    },
    body: [
      'On 17 January 2026 we put on beachside Pilates at Dixon Park with Toosh Pilates.',
      'The plan was to set up on the sand. The tide had other ideas — it was exceptionally high that morning — so we moved the session onto the grass instead.',
      'It still went ahead. Same instructor, same group, slightly different patch of Dixon Park. A bit of improvisation, nothing dramatic.',
    ],
    details: [
      'Thank you to Toosh Pilates for running the session and rolling with the change of location.',
    ],
    collaborators: [{ name: 'Toosh Pilates', role: 'Instructor' }],
    cta: {
      label: "Keen for more activities like this? Tell us what you'd join.",
      href: '/explore',
      supporting: 'Pick the ideas you would actually turn up for.',
    },
    relatedSlugs: ['dinner-club-april-2026', 'newcastle-digest-trivia-night'],
  },
  {
    slug: 'newcastle-digest-trivia-night',
    title: 'Newcastle Digest Trivia Night',
    occurredOn: '2026-07-30',
    venue: 'Modus Merewether',
    summary:
      'A community trivia night at Modus Merewether — Newcastle questions, general knowledge, and a few prizes.',
    attendeeNote: 'Approximately 35 attendees.',
    layout: 'photo-led',
    seoTitle: 'Newcastle Digest Trivia Night — 30 July 2026 | Newcastle Digest Experiences',
    seoDescription:
      'Recap of Newcastle Digest Trivia Night at Modus Merewether on 30 July 2026 — about 35 attendees, local questions and prizes.',
    hero: {
      src: '/past/modus-merewether.jpg',
      alt: 'Interior of Modus Merewether on trivia night',
      caption: 'Modus Merewether',
    },
    gallery: [
      {
        src: '/past/garage-girls-modus.jpg',
        alt: 'The Garage Girls plus Lucy at Newcastle Digest Trivia Night',
        caption: 'The Garage Girls plus Lucy — back again after Dinner Club',
      },
    ],
    body: [
      'On 30 July 2026 we hosted trivia at Modus Merewether. Around 35 people turned up for a mix of Newcastle-related questions and general knowledge, with prizes on the line.',
      'It was a straightforward community night — tables, questions, a bit of friendly competition, and a room that felt easy to walk into alone.',
      'A few familiar faces from Dinner Club were there too, including members of the Garage Girls group, who came along together. Nice to see people coming back for a second night.',
    ],
    collaborators: [{ name: 'Modus Merewether', role: 'Venue' }],
    cta: {
      label: 'Want to come along next time? Join the Experiences list.',
      href: '/get-involved',
      supporting: 'Get a note when the next dinner, club or activity is locked in.',
    },
    relatedSlugs: ['dinner-club-april-2026', 'beachside-pilates'],
  },
];

const RECAP_BY_SLUG = new Map(PAST_RECAPS.map((recap) => [recap.slug, recap]));

export function resolvePastSlug(slug: string): string {
  return resolveAlias(slug);
}

export function getPastRecap(slug: string): PastExperienceRecap | undefined {
  return RECAP_BY_SLUG.get(resolvePastSlug(slug));
}

export function listPastRecaps(): PastExperienceRecap[] {
  return [...PAST_RECAPS].sort(
    (a, b) => new Date(b.occurredOn).getTime() - new Date(a.occurredOn).getTime()
  );
}

export function recapToListItem(recap: PastExperienceRecap, index: number): PastExperience {
  return {
    id: `recap-${recap.slug}`,
    slug: recap.slug,
    title: recap.title,
    occurred_on: recap.occurredOn,
    venue: recap.venue,
    summary: recap.summary,
    attendee_note: recap.attendeeNote || null,
    ticket_note: recap.ticketNote || null,
    image_url: recap.hero?.src || null,
    sort_order: index,
  };
}

/** Prefer API list rows when present; fill gaps and enrich from editorial recaps. */
export function mergePastExperiences(apiRows: PastExperience[]): PastExperience[] {
  if (!apiRows.length) {
    return listPastRecaps().map(recapToListItem);
  }

  const byResolved = new Map<string, PastExperience>();
  apiRows.forEach((row) => {
    const slug = resolvePastSlug(row.slug);
    const recap = getPastRecap(slug);
    byResolved.set(slug, {
      ...row,
      slug,
      title: recap?.title || row.title,
      summary: recap?.summary || row.summary,
      image_url: recap?.hero?.src || row.image_url || null,
      attendee_note: recap?.attendeeNote ?? row.attendee_note,
      ticket_note: recap?.ticketNote ?? row.ticket_note,
    });
  });

  listPastRecaps().forEach((recap, index) => {
    if (!byResolved.has(recap.slug)) {
      byResolved.set(recap.slug, recapToListItem(recap, index));
    }
  });

  return Array.from(byResolved.values()).sort(
    (a, b) => new Date(b.occurred_on).getTime() - new Date(a.occurred_on).getTime()
  );
}
