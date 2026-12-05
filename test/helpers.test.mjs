// Plain Node tests for the helpers that need no browser or Vite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from '../src/safeNext.js';
import { dollarAmount } from '../src/moneyFormat.js';
import { emailFromLink } from '../src/emailFromLink.js';
import { catalogForSite, isOfmProfile } from '../src/pricingData.js';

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

test('readSession and signOut use the shared sign-in keys', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const { readSession, signOut } = await import('../src/session.js');
  assert.equal(readSession(), null);
  localStorage.setItem('access_token', 't'); localStorage.setItem('people_id', '7'); localStorage.setItem('first_name', 'Ann');
  assert.deepEqual(readSession(), { firstName: 'Ann', peopleId: '7' });
  signOut();
  assert.equal(readSession(), null);
});

test('one plan set for every type: detected from the families offered, titled by tier', async () => {
  const { isOneSetForEveryType, planTitle } = await import('../src/packageDisplay.js');
  assert.equal(isOneSetForEveryType({ profiles: ['ofn'] }), true);
  assert.equal(isOneSetForEveryType({ profiles: ['ofm'] }), true);
  assert.equal(isOneSetForEveryType({ profiles: ['food'] }), false);
  assert.equal(isOneSetForEveryType({ profiles: [] }), false);
  assert.equal(isOneSetForEveryType(null), false);
  assert.equal(planTitle({ TierKey: 'community', PackageName: 'Farm Basic' }, true), 'Community');
  assert.equal(planTitle({ TierKey: 'community', PackageName: 'Farm Basic' }, false), 'Farm Basic');
  assert.equal(planTitle({ TierKey: null, PackageName: 'Lone Ranch Custom' }, true), 'Lone Ranch Custom');
});

test('plan groups: OFM keeps its own families, OFN the rest', () => {
  assert.ok(isOfmProfile('ofm') && isOfmProfile('ofm_farms') && isOfmProfile('OFM_stores'));
  assert.ok(!isOfmProfile('farms') && !isOfmProfile('ofmx') && !isOfmProfile(null));
  const rows = (keys) => keys.map(k => ({ ProfileKey: k }));
  const c = { profiles: rows(['farms', 'ofm_farms', 'food', 'ofm']), plans: rows(['farms', 'ofm_farms']), access: [] };
  const keys = (x) => x.profiles.map(r => r.ProfileKey);
  assert.deepEqual(keys(catalogForSite(c, 'ofm')), ['ofm_farms', 'ofm']);
  assert.deepEqual(catalogForSite(c, 'ofm').plans.map(r => r.ProfileKey), ['ofm_farms']);
  assert.deepEqual(keys(catalogForSite(c, 'ofn')), ['farms', 'food']);
  // before any OFM plans exist, OFM shows the whole catalog as before
  const none = { profiles: rows(['farms']), plans: [], access: [] };
  assert.equal(catalogForSite(none, 'ofm'), none);
});
