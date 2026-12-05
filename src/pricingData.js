// Plan data shared by /pricing, /pricing/start and new-business sign-up.
// One account, one subscription: a business picks every profile that
// describes it and one tier; the price is the highest among its profiles at
// that tier (the backend charges the same way).
const API_URL = import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000';

// The 2026-12 ladder (Community, Starter, Growth, Professional; Enterprise is contact sales) with
// the earlier Essential and Pro beside the tiers they become. Only tiers that have plans are offered
// (tiersInUse), so the page shows whichever set the database has.
export const TIER_ORDER = ['community', 'starter', 'essential', 'growth', 'pro', 'professional', 'enterprise'];
const TIER_NAMES = {
  community: 'Community', starter: 'Starter', essential: 'Essential', growth: 'Growth',
  pro: 'Pro', professional: 'Professional', enterprise: 'Enterprise',
};
const TIERS_BEFORE_2026_12 = ['community', 'essential', 'pro', 'enterprise'];

/** The tiers that have at least one plan in the catalog, in ladder order. */
export function tiersInUse(catalog) {
  const used = new Set((catalog?.plans || []).map(p => p.TierKey));
  const list = TIER_ORDER.filter(t => used.has(t));
  return list.length ? list : TIERS_BEFORE_2026_12;
}
// Our public marketplace, where shoppers find the businesses and listings on this network.
export const FARMERS_MARKET_URL = 'https://oatmealfarmersmarket.com';
// Our sister site for running a farm or ranch: the same account signs in there.
export const FARM_NETWORK_URL = 'https://oatmealfarmnetwork.com';

export const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: Number(n) % 1 ? 2 : 0 })
    .format(Number(n) || 0);

// One plan per site (owner, 2026-12-04). Oatmeal Farmers Market ('ofm') sells only its own plans
// (profile 'ofm', selling to the public); until those exist its catalog is shown as it comes.
// Oatmeal Farm Network ('ofn') sells the business-to-business plans and leaves the 'ofm' ones out.
// Oatmeal Farmers Market's plan families: the single 'ofm' set, and each plan group's 'ofm_<group>'
// (owner, 2026-12-04: plans by business type, combined into groups; app/plan_groups.py in the OFN backend).
export const isOfmProfile = (key) => /^ofm(_|$)/i.test(String(key || ''));

export function catalogForSite(c, site) {
  const ofmRow = (row) => isOfmProfile(row.ProfileKey);
  if (site === 'ofm') {
    if (!(c.profiles || []).some(ofmRow)) return c;
    return { ...c, profiles: c.profiles.filter(ofmRow), plans: (c.plans || []).filter(ofmRow), access: (c.access || []).filter(ofmRow) };
  }
  const keep = (row) => !ofmRow(row);
  return { ...c, profiles: (c.profiles || []).filter(keep), plans: (c.plans || []).filter(keep), access: (c.access || []).filter(keep) };
}

/** The loadCatalog for one site ('ofn' or 'ofm'): the plan catalog, fetched once and kept. */
export function makeLoadCatalog(site) {
  let catalogPromise = null;
  return function loadCatalog() {
    if (!catalogPromise) {
      catalogPromise = fetch(`${API_URL}/api/plan-catalog`)
        .then(r => { if (!r.ok) throw new Error('Could not load plans.'); return r.json(); })
        .then(c => catalogForSite(c, site))
        .catch(e => { catalogPromise = null; throw e; });
    }
    return catalogPromise;
  };
}

export function parseProfiles(value, catalog) {
  const valid = new Set((catalog?.profiles || []).map(p => p.ProfileKey));
  return [...new Set(String(value || '').split(',').map(s => s.trim()).filter(s => valid.has(s)))];
}

export function planFor(catalog, profile, tier) {
  return (catalog?.plans || []).find(p => p.ProfileKey === profile && p.TierKey === tier) || null;
}

function profileOrder(catalog) {
  const o = {};
  (catalog?.profiles || []).forEach(p => { o[p.ProfileKey] = p.SortOrder; });
  return o;
}

// What a business with these profiles pays at this tier, and what it gets.
export function offerFor(catalog, profiles, tier, cycle) {
  const order = profileOrder(catalog);
  const plans = [...profiles].sort((a, b) => (order[a] ?? 99) - (order[b] ?? 99))
    .map(p => planFor(catalog, p, tier)).filter(Boolean);
  if (!plans.length) return null;
  const priceOf = (p) => (cycle === 'yearly' ? p.YearlyPrice : p.MonthlyPrice);
  const custom = plans.some(p => p.MonthlyPrice == null);
  const priced = plans.filter(p => p.MonthlyPrice != null);
  const charged = [...plans].sort((a, b) =>
    (Number(b.IsContactSales) - Number(a.IsContactSales)) || ((b.MonthlyPrice ?? 0) - (a.MonthlyPrice ?? 0)))[0];
  const price = priced.length ? Math.max(...priced.map(p => Number(priceOf(p)) || 0)) : null;
  const monthlyFull = priced.length ? Math.max(...priced.map(p => Number(p.MonthlyPrice) || 0)) : null;

  // What the plans include, straight from Admin -> Subscriptions: the
  // features ticked on each package (combined across the chosen activities)
  // and its listing allowances.
  const names = featureNames(catalog);
  const keys = [...new Set(plans.flatMap(p => p.features || []))]
    .sort((a, b) => (names[a]?.order ?? 9999) - (names[b]?.order ?? 9999));
  const benefits = keys.map(k => names[k]?.name || k);
  const maxOf = (col) => {
    const vals = plans.map(p => p[col]);
    if (vals.some(v => v == null)) return null;          // NULL = unlimited
    return Math.max(...vals.map(Number));
  };
  const listings = [
    ['MaxForSaleListings', 'livestock listing'],
    ['MaxStudListings', 'stud listing'],
  ].map(([col, noun]) => {
    const n = maxOf(col);
    return n && n > 0 ? `${n} ${noun}${n === 1 ? '' : 's'}` : null;
  }).filter(Boolean);
  // Mapped fields, for plans with precision ag (blank = unlimited).
  if (keys.includes('precision_ag')) {
    const f = maxOf('MaxFields');
    listings.push(f == null ? 'Unlimited precision ag fields' : `Up to ${f} precision ag field${f === 1 ? '' : 's'}`);
  }
  return {
    tier,
    plans,
    charged,
    custom,
    contactSales: plans.some(p => p.IsContactSales),
    // Any chosen plan not yet on sale makes the whole offer coming soon.
    comingSoon: plans.some(p => p.IsComingSoon),
    comingSoonPlan: plans.find(p => p.IsComingSoon) || null,
    isFrom: plans.some(p => p.PriceIsFrom),
    price,
    monthlyFull,
    free: !custom && price === 0,
    benefits,
    listings,
    description: plans.length === 1 ? (plans[0].Description || '') : '',
  };
}

export function priceLabel(offer) {
  if (!offer) return '';
  if (offer.custom) return 'Custom';
  if (offer.free) return 'Free';
  return `${offer.isFrom ? 'from ' : ''}${money(offer.price)}`;
}

// Feature comparison rows for these profiles: each feature with the lowest
// tier that includes it, grouped in the catalog's group order.
export function featureGroups(catalog, profiles) {
  const wanted = new Set(['*', ...profiles]);
  const minRank = {};
  (catalog?.access || []).forEach(a => {
    if (!wanted.has(a.ProfileKey)) return;
    minRank[a.FeatureKey] = Math.min(minRank[a.FeatureKey] ?? 99, a.MinTierRank);
  });
  const groups = (catalog?.groups || []).map(g => ({ group: g, rows: [] }));
  const byName = Object.fromEntries(groups.map(g => [g.group, g]));
  (catalog?.features || [])
    .filter(f => minRank[f.FeatureKey] !== undefined)
    .forEach(f => byName[f.FeatureGroup]?.rows.push({ ...f, minRank: minRank[f.FeatureKey] }));
  return groups.filter(g => g.rows.length);
}

// Feature key -> { name, order } for every feature a plan has ticked.
export function featureNames(catalog) {
  const m = {};
  (catalog?.plan_features || []).forEach((f, i) => { m[f.FeatureKey] = { name: f.FeatureName, order: i }; });
  return m;
}

// Comparison rows: every feature any chosen plan includes, with the tiers
// whose plan (for these activities) has it ticked. No tier assumptions.
export function featureMatrix(catalog, profiles) {
  const names = featureNames(catalog);
  const byTier = {};
  const tiers = tiersInUse(catalog);
  tiers.forEach(t => {
    byTier[t] = new Set(profiles.map(p => planFor(catalog, p, t)).filter(Boolean).flatMap(p => p.features || []));
  });
  const keys = [...new Set(Object.values(byTier).flatMap(s => [...s]))]
    .sort((a, b) => (names[a]?.order ?? 9999) - (names[b]?.order ?? 9999));
  return keys.map(k => ({ key: k, name: names[k]?.name || k, tiers: tiers.filter(t => byTier[t].has(k)) }));
}

export function tierName(catalog, tier) {
  return (catalog?.tiers || []).find(t => t.TierKey === tier)?.TierName || TIER_NAMES[tier] || tier;
}

export function profileNames(catalog, profiles, field = 'ShortName') {
  const map = Object.fromEntries((catalog?.profiles || []).map(p => [p.ProfileKey, p[field]]));
  const order = profileOrder(catalog);
  return [...profiles].sort((a, b) => (order[a] ?? 99) - (order[b] ?? 99)).map(p => map[p] || p);
}
