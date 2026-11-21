import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isHoneypotTriggered,
  resolveRegistrationIntent,
} from '../../api/_lib/registration.js';

describe('resolveRegistrationIntent', () => {
  it('uses join for new or unverified subscribers', () => {
    assert.equal(resolveRegistrationIntent(null), 'join');
    assert.equal(resolveRegistrationIntent({ email_verified_at: null }), 'join');
  });

  it('uses update_interests for verified subscribers', () => {
    assert.equal(
      resolveRegistrationIntent({ email_verified_at: '2026-03-21T00:00:00.000Z' }),
      'update_interests'
    );
  });
});

describe('isHoneypotTriggered', () => {
  it('allows empty honeypot values', () => {
    assert.equal(isHoneypotTriggered(undefined), false);
    assert.equal(isHoneypotTriggered(''), false);
  });

  it('blocks filled honeypot fields', () => {
    assert.equal(isHoneypotTriggered('https://spam.example'), true);
  });
});
