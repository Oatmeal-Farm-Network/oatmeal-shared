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

// The band's links: switch to the tab already showing a site, else open it in a new tab (siteTabs.js).
import { nameThisTab, openSite, tabName } from '../src/siteTabs.js';

const click = (over = {}) => ({ button: 0, defaultPrevented: false, prevented: false, preventDefault() { this.prevented = true; }, ...over });
const ofm = { key: 'ofm', href: 'https://oatmealfarmersmarket.com' };
function fakeWindow(found) {
  const calls = [];
  return { calls, location: { href: 'https://oatmealfarmnetwork.com/' },
    open(url, name) { calls.push([url, name]); return found; } };
}

test('openSite switches to the tab already showing the site, without loading anything in it', () => {
  let focused = false;
  const tab = { get location() { throw new Error('cross-origin'); }, focus() { focused = true; } };
  const win = fakeWindow(tab); const e = click();
  assert.equal(openSite(e, ofm, win), 'switched');
  assert.deepEqual(win.calls, [['', 'oatmeal-site-ofm']]);
  assert.ok(e.prevented && focused);
});

test('openSite opens the site in a new tab when none shows it, keeping this tab as its opener', () => {
  const opener = {};
  const tab = { location: { href: 'about:blank' }, opener, focus() {} };
  const win = fakeWindow(tab);
  assert.equal(openSite(click(), ofm, win), 'opened');
  assert.equal(tab.location.href, 'https://oatmealfarmersmarket.com');
  assert.equal(tab.opener, opener);  // dropping it made Chrome lose track of the tab (siteTabs.js)
});

test('openSite goes there in this tab when pop-ups are blocked', () => {
  const win = fakeWindow(null);
  assert.equal(openSite(click(), ofm, win), 'here');
  assert.equal(win.location.href, 'https://oatmealfarmersmarket.com');
});

test('openSite leaves Ctrl-, Cmd-, Shift- and middle-clicks to the browser', () => {
  for (const over of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
    const win = fakeWindow({}); const e = click(over);
    assert.equal(openSite(e, ofm, win), 'browser');
    assert.equal(win.calls.length, 0); assert.equal(e.prevented, false);
  }
});

test('nameThisTab names the tab after its site, but keeps a name another page gave it', () => {
  const a = { name: '' }; nameThisTab('ofn', a); assert.equal(a.name, tabName('ofn'));
  const b = { name: 'oatmeal-site-ofm' }; nameThisTab('ofn', b); assert.equal(b.name, 'oatmeal-site-ofn');
  const c = { name: 'checkout-window' }; nameThisTab('ofn', c); assert.equal(c.name, 'checkout-window');
});

test('siteForHost and isOwnHost: Over The Fence Social, on its own domain and under OFN', async () => {
  const { siteForHost, isOwnHost } = await import('../src/siteTabs.js');
  assert.equal(siteForHost('overthefence.social', 'ofn'), 'otf');
  assert.equal(siteForHost('www.overthefence.social', 'ofn'), 'otf');
  assert.equal(siteForHost('social.oatmealfarmnetwork.com', 'ofn'), 'otf');
  assert.equal(siteForHost('oatmealfarmnetwork.com', 'x'), 'ofn');
  assert.equal(siteForHost('www.oatmealholidayvillage.com', 'x'), 'hv');
  assert.equal(siteForHost('oatmealfarmersmarket.com', 'x'), 'ofm');
  assert.equal(siteForHost('localhost', 'ofm'), 'ofm');
  assert.ok(isOwnHost('overthefence.social') && isOwnHost('www.overthefence.social') && isOwnHost('social.oatmealfarmnetwork.com'));
  assert.ok(isOwnHost('oatmealai.tech') && isOwnHost('localhost'));
  assert.ok(!isOwnHost('overthefence.social.evil.example') && !isOwnHost('customerfarm.com') && !isOwnHost(''));
});
