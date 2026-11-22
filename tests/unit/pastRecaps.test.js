import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PAST_PUBLIC_SLUGS, PAST_SLUG_ALIASES, resolvePastSlug } from '../../lib/pastSlugMap.js';

describe('past experience slugs', () => {
  it('resolves legacy slugs to public URLs', () => {
    assert.equal(resolvePastSlug('dinner-club-april-9-2026'), 'dinner-club-april-2026');
    assert.equal(resolvePastSlug('beachside-pilates-2026'), 'beachside-pilates');
    assert.equal(resolvePastSlug('trivia-night-modus-2026'), 'newcastle-digest-trivia-night');
    assert.equal(resolvePastSlug('dinner-club-april-2026'), 'dinner-club-april-2026');
  });

  it('keeps the three verified public slugs stable', () => {
    assert.deepEqual([...PAST_PUBLIC_SLUGS].sort(), [
      'beachside-pilates',
      'dinner-club-april-2026',
      'newcastle-digest-trivia-night',
    ]);
    assert.equal(Object.keys(PAST_SLUG_ALIASES).length, 3);
  });
});
