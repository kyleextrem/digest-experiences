type AnalyticsEvent =
  | 'idea_select'
  | 'waitlist_submit'
  | 'partner_submit'
  | 'suggestion_submit'
  | 'experience_view'
  | 'booking_click'
  | 'sponsorship_enquiry';

/**
 * Lightweight analytics hook. Forwards to window.dataLayer / gtag when present.
 * Safe no-op otherwise — preserves room for existing analytics without requiring it.
 */
export function trackEvent(
  event: AnalyticsEvent,
  payload: Record<string, string | number | boolean | undefined> = {}
) {
  try {
    const detail = { event, ...payload, source: 'experiences' };
    const w = window as Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer?.push(detail);
    if (typeof w.gtag === 'function') {
      w.gtag('event', event, payload);
    }
  } catch {
    // Ignore analytics failures.
  }
}
