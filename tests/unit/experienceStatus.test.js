import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const LABELS = {
  announced: 'Tickets available',
  bookable: 'Tickets available',
  coming_soon: 'Coming soon',
  sold_out: 'Sold out',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function normalize(status) {
  if (status === 'announced' || status === 'bookable') return 'bookable';
  return status;
}

describe('booking status normalisation', () => {
  it('maps legacy announced to bookable', () => {
    assert.equal(normalize('announced'), 'bookable');
    assert.equal(LABELS.announced, LABELS.bookable);
  });

  it('keeps sold out and coming soon distinct', () => {
    assert.equal(normalize('sold_out'), 'sold_out');
    assert.equal(normalize('coming_soon'), 'coming_soon');
  });
});
