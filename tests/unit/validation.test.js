import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  confirmSchema,
  manageUpdateSchema,
  registerSchema,
} from '../../api/_lib/validation.js';

const validIdeaId = '11111111-1111-4111-8111-111111111111';

describe('registerSchema', () => {
  it('accepts a general waitlist signup with consent', () => {
    const parsed = registerSchema.safeParse({
      firstName: 'Alex',
      email: 'Alex@Example.com',
      ideaIds: [],
      marketingConsent: true,
      website: '',
    });
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.email, 'alex@example.com');
    assert.deepEqual(parsed.data.ideaIds, []);
  });

  it('accepts individual activity interest UUIDs', () => {
    const parsed = registerSchema.safeParse({
      firstName: 'Alex',
      email: 'alex@example.com',
      ideaIds: [validIdeaId],
      marketingConsent: true,
    });
    assert.equal(parsed.success, true);
    assert.deepEqual(parsed.data.ideaIds, [validIdeaId]);
  });

  it('rejects missing marketing consent', () => {
    const parsed = registerSchema.safeParse({
      firstName: 'Alex',
      email: 'alex@example.com',
      ideaIds: [],
      marketingConsent: false,
    });
    assert.equal(parsed.success, false);
  });

  it('rejects non-UUID idea ids', () => {
    const parsed = registerSchema.safeParse({
      firstName: 'Alex',
      email: 'alex@example.com',
      ideaIds: ['dinner-club'],
      marketingConsent: true,
    });
    assert.equal(parsed.success, false);
  });
});

describe('confirmSchema', () => {
  it('requires a substantial opaque token', () => {
    assert.equal(confirmSchema.safeParse({ token: 'short' }).success, false);
    assert.equal(
      confirmSchema.safeParse({ token: 'a'.repeat(32) }).success,
      true
    );
  });
});

describe('manageUpdateSchema', () => {
  it('accepts interest updates with a token', () => {
    const parsed = manageUpdateSchema.safeParse({
      token: 'a'.repeat(32),
      ideaIds: [validIdeaId],
    });
    assert.equal(parsed.success, true);
  });

  it('allows clearing all interests', () => {
    const parsed = manageUpdateSchema.safeParse({
      token: 'a'.repeat(32),
      ideaIds: [],
    });
    assert.equal(parsed.success, true);
    assert.deepEqual(parsed.data.ideaIds, []);
  });
});
