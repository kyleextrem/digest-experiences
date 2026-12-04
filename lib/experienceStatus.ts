export type ConfirmedExperienceStatus =
  | 'announced'
  | 'coming_soon'
  | 'bookable'
  | 'sold_out'
  | 'completed'
  | 'cancelled'
  | 'archived';

/** Public booking lifecycle after normalising legacy `announced` → bookable. */
export type PublicBookingStatus =
  | 'coming_soon'
  | 'bookable'
  | 'sold_out'
  | 'completed'
  | 'cancelled';

export function normalizeBookingStatus(
  status: ConfirmedExperienceStatus | string
): PublicBookingStatus | 'archived' | 'draft' {
  switch (status) {
    case 'announced':
    case 'bookable':
      return 'bookable';
    case 'coming_soon':
      return 'coming_soon';
    case 'sold_out':
      return 'sold_out';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return 'cancelled';
    case 'archived':
      return 'archived';
    default:
      return 'draft';
  }
}

export function bookingStatusLabel(status: ConfirmedExperienceStatus | string): string {
  const normalized = normalizeBookingStatus(status);
  switch (normalized) {
    case 'coming_soon':
      return 'Coming soon';
    case 'bookable':
      return 'Tickets available';
    case 'sold_out':
      return 'Sold out';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    case 'archived':
      return 'Archived';
    case 'draft':
      return 'Draft';
    default: {
      const _exhaustive: never = normalized;
      return _exhaustive;
    }
  }
}

export function isUpcomingListingStatus(status: ConfirmedExperienceStatus | string): boolean {
  const normalized = normalizeBookingStatus(status);
  return normalized === 'coming_soon' || normalized === 'bookable' || normalized === 'sold_out';
}

export function canShowBookingCta(status: ConfirmedExperienceStatus | string): boolean {
  return normalizeBookingStatus(status) === 'bookable';
}

export function formatSydneyDateTime(
  iso: string | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }
): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-AU', { timeZone: 'Australia/Sydney', ...options });
}

export function formatTicketPrice(
  cents: number | null | undefined,
  currency = 'AUD'
): string | null {
  if (cents == null) return null;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
