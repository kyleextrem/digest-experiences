/**
 * Pure helpers for Experiences registration / interest flows.
 * Kept free of I/O so unit tests can cover critical intent rules.
 */

export function resolveRegistrationIntent(existingSubscriber) {
  return existingSubscriber?.email_verified_at != null ? 'update_interests' : 'join';
}

export function isHoneypotTriggered(website) {
  return typeof website === 'string' && website.length > 0;
}
