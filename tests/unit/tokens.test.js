import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generateOpaqueToken, hashToken, tokenExpiry } from '../../api/_lib/tokens.js';

describe('interest tokens', () => {
  it('generates opaque unique tokens', () => {
    const a = generateOpaqueToken();
    const b = generateOpaqueToken();
    assert.notEqual(a, b);
    assert.ok(a.length >= 40);
  });

  it('hashes tokens without reversible plaintext', () => {
    const token = generateOpaqueToken();
    const hash = hashToken(token);
    assert.equal(hash.length, 64);
    assert.equal(hashToken(token), hash);
    assert.notEqual(hash, token);
  });

  it('produces future expiry timestamps', () => {
    const before = Date.now();
    const expiry = Date.parse(tokenExpiry(24));
    assert.ok(expiry > before);
    assert.ok(expiry - before >= 23 * 60 * 60 * 1000);
  });
});
