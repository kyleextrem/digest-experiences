/** Restrained editorial treatments — no pastel rainbow system. */

export type EditorialTone = 'ink' | 'tide' | 'sand' | 'mist';

const PAST_TONES: Record<string, EditorialTone> = {
  'dinner-club-april-2026': 'ink',
  'dinner-club-april-9-2026': 'ink',
  'newcastle-digest-trivia-night': 'tide',
  'trivia-night-modus-2026': 'tide',
  'beachside-pilates': 'sand',
  'beachside-pilates-2026': 'sand',
};

export function pastEditorialTone(slug: string): EditorialTone {
  return PAST_TONES[slug] || 'mist';
}

export function pastPanelClasses(tone: EditorialTone): string {
  switch (tone) {
    case 'ink':
      return 'bg-brand-night text-white';
    case 'tide':
      return 'bg-brand-tide text-white';
    case 'sand':
      return 'bg-brand-sand text-brand-night';
    case 'mist':
      return 'bg-brand-mist text-brand-night';
    default: {
      const _exhaustive: never = tone;
      return _exhaustive;
    }
  }
}
