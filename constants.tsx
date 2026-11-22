
import React from 'react';
import { HostedEvent } from './types';

export const MOCK_EVENTS: HostedEvent[] = []; // Intentionally empty for now

export type FAQCategory = 'general' | 'dinner-club';

export interface FAQItem {
  question: string;
  answer: string;
  category?: FAQCategory;
}

export const FAQ_DATA: FAQItem[] = [
  {
    question: 'Are these the same events listed in the weekly newsletter?',
    answer:
      'No. The newsletter covers what is on around town. This site is for nights Newcastle Digest runs ourselves — dinners, clubs and activities we host or co-host.',
    category: 'general',
  },
  {
    question: 'What do these events cost?',
    answer:
      'It depends. Some are free or low-cost (like beach Pilates). Others are ticketed when we need to cover a venue or booking fee. We will always say the price before you sign up.',
    category: 'general',
  },
  {
    question: 'How does the Dinner Club work?',
    answer:
      'Join the Dinner Club notify list. When we lock in a venue and date, we invite people from that list to book. Tables are mixed so you meet new people — most guests come alone.',
    category: 'dinner-club',
  },
  {
    question: "What's included?",
    answer:
      'Your booking holds a seat at the dinner. You pay for your own food and drinks at the restaurant. After-dinner drinks are optional if the group wants to keep going.',
    category: 'dinner-club',
  },
  {
    question: 'How much does Dinner Club cost?',
    answer:
      'The booking fee is $15 per person, per dinner. Food and drinks at the restaurant are on you.',
    category: 'dinner-club',
  },
  {
    question: 'Can I come alone?',
    answer:
      'Yes — most people do. Whether it is a free meetup or a ticketed dinner, you do not need to bring anyone.',
    category: 'general',
  },
  {
    question: 'What is your refund policy?',
    answer:
      'Plans change — we get it. Cancel up to 72 hours before Dinner Club for a full refund via your booking dashboard. After that we can release your seat so the table stays balanced, but we cannot refund.',
    category: 'dinner-club',
  },
];
