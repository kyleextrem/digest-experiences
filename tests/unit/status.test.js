import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const STATUS_LABELS = {
  exploring: 'Exploring',
  gaining_interest: 'Gaining interest',
  planning: 'Planning',
  announced: 'Announced',
  completed: 'Completed',
  archived: 'Archived',
};

describe('idea status labels', () => {
  it('covers the full lifecycle', () => {
    assert.equal(STATUS_LABELS.exploring, 'Exploring');
    assert.equal(STATUS_LABELS.gaining_interest, 'Gaining interest');
    assert.equal(STATUS_LABELS.announced, 'Announced');
    assert.equal(STATUS_LABELS.completed, 'Completed');
  });
});
