// Plain Node tests for the helpers that need no browser or Vite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from '../src/safeNext.js';
import { dollarAmount } from '../src/moneyFormat.js';
import { emailFromLink } from '../src/emailFromLink.js';

test('safeNext follows only paths on this site', () => {
  assert.equal(safeNext('/account'), '/account');
  assert.equal(safeNext('//evil.example'), null);
  assert.equal(safeNext('/\\evil.example'), null);
  assert.equal(safeNext('https://evil.example'), null);
  assert.equal(safeNext(undefined), null);
});

test('dollarAmount keeps whole dollars whole and cents at two places', () => {
  assert.equal(dollarAmount(49), '49');
  assert.equal(dollarAmount(119.2), '119.20');
  assert.equal(dollarAmount('x'), '0');
});

test('emailFromLink takes only something shaped like an address', () => {
  assert.equal(emailFromLink(new URLSearchParams({ email: ' a.b@farm.com ' })), 'a.b@farm.com');
  assert.equal(emailFromLink(new URLSearchParams({ email: 'not an email' })), '');
  assert.equal(emailFromLink(new URLSearchParams({})), '');
});
