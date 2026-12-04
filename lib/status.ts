import type { IdeaStatus, PopularitySignal } from './types';

export function statusLabel(status: IdeaStatus): string {
  switch (status) {
    case 'exploring':
      return 'Exploring';
    case 'gaining_interest':
      return 'Gaining interest';
    case 'planning':
      return 'Planning';
    case 'announced':
      return 'Announced';
    case 'completed':
      return 'Completed';
    case 'archived':
      return 'Archived';
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function popularityLabel(signal: PopularitySignal | undefined): string {
  switch (signal) {
    case 'high':
      return 'Lots of interest';
    case 'growing':
      return 'Interest building';
    case 'early':
      return 'People are interested';
    case 'new':
    case undefined:
      return 'New idea';
    default: {
      const _exhaustive: never = signal;
      return _exhaustive;
    }
  }
}

/** Public UI: only surface a status when it meaningfully changes how people should read the idea. */
export function publicStatusLabel(status: IdeaStatus): string | null {
  switch (status) {
    case 'exploring':
    case 'gaining_interest':
    case 'archived':
      return null;
    case 'planning':
      return 'In planning';
    case 'announced':
      return 'Announced';
    case 'completed':
      return 'Completed';
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function formatExperienceDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
