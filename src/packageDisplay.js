// How subscription packages are shown: price order, descriptions, listing
// allowances and prices. Shared by /pricing and the plan picker
// (AccountPackagePicker).
import DOMPurify from 'dompurify';

// Cheapest first, free plans at the top; custom-priced "contact us" plans
// have no price and go last.
export const priceRank = (p) => (p.IsContactSales && !(Number(p.MonthlyPrice) > 0))
  ? Number.POSITIVE_INFINITY
  : Number(p.MonthlyPrice) || 0;
export const byPrice = (a, b) =>
  priceRank(a) - priceRank(b)
  || (Number(a.YearlyPrice) || 0) - (Number(b.YearlyPrice) || 0)
  || (a.SortOrder ?? 0) - (b.SortOrder ?? 0);

// Package descriptions are written in the admin's rich-text editor, so they
// arrive as HTML. Clean it before showing it; plain text is shown as is.
export const descriptionHtml = (text) => DOMPurify.sanitize(String(text || ''), {
  ALLOWED_TAGS: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'ul', 'ol', 'li', 'span', 'a', 'h3', 'h4'],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
});
export const isEmptyHtml = (html) => !html.replace(/<[^>]*>|&nbsp;|\s/g, '');

// Listing allowances as bullets. The admin stores a number, 0 for "not
// included" and blank for unlimited: show a count above 0 and "Unlimited"
// for blank; leave 0 out.
const LISTING_ALLOWANCES = [
  // One allowance shared by every listing the plan's website sells (2026-12 plans). Blank on the
  // older plans means "no shared cap", not a selling point, so it shows only on the 2026-12 plans.
  { key: 'MaxActiveListings',  noun: 'active listing', sharedCap: true },
  // Livestock, service and equipment listings draw on the shared allowance when a plan has one, so
  // their own caps are only shown on plans without it.
  { key: 'MaxForSaleListings', noun: 'livestock listing', pooled: true },
  { key: 'MaxStudListings',    noun: 'stud listing' },
  { key: 'MaxServiceListings', noun: 'service listing', needs: 'services', pooled: true },
  { key: 'MaxEquipmentListings', noun: 'equipment listing', needs: 'equipment', pooled: true },
  // Livestock, services, produce and products shown first, with a badge (backend app/featured.py).
  { key: 'MaxFeaturedListings', noun: 'featured listing' },
  // Only for packages with precision ag; the others have 0 fields.
  { key: 'MaxFields',          noun: 'precision ag field', needs: 'precision_ag' },
];
// Where every business's public profile and listings appear: both directories and marketplaces list every type.
export const PUBLIC_SITES_LINE = 'Your profile and listings are public on Oatmeal Farm Network and Oatmeal Farmers Market';
// A plan's free ad months and the websites its ad runs on (oatmeal-ai.com → Admin → Subscriptions). Nothing set, nothing said.
const adBullets = (p) => {
  const sites = [p.IncludesOFN && 'Oatmeal Farm Network', p.IncludesOFM && 'Oatmeal Farmers Market'].filter(Boolean).join(' and ');
  // FreeAdMonths: ad months with yearly billing. FreeAdMonthsMonthly: with monthly billing;
  // missing or blank, it is 0 for a plan marked AdMonthsYearlyOnly, else the same as yearly.
  const n = Number(p.FreeAdMonths) || 0;
  const m = p.FreeAdMonthsMonthly == null ? (p.AdMonthsYearlyOnly ? 0 : n) : (Number(p.FreeAdMonthsMonthly) || 0);
  if (!sites || !(n > 0 || m > 0)) return [];
  const months = (k) => (k === 1 ? '1 month' : `${k} months`);
  if (m > 0 && n === 0) return [{ key: 'ads', text: `A free ad for your business on ${sites}, ${months(m)} a year, with monthly billing` }];
  if (m > 0 && m !== n) return [{ key: 'ads', text: `A free ad for your business on ${sites}: ${months(n)} a year with yearly billing, ${months(m)} with monthly billing` }];
  // Pro plans: the ad months come only with yearly billing.
  if (m === 0) {
    const words = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
    const where = p.IncludesOFN && p.IncludesOFM ? 'both sites' : sites;
    return [{ key: 'ads', text: `${words[n] || n} free month${n === 1 ? '' : 's'} of advertising on ${where}, with a yearly subscription` }];
  }
  return [{ key: 'ads', text: `A free ad for your business on ${sites}, ${n === 1 ? '1 month' : `${n} months`} a year` }];
};
// The 2026-12 plans are in (owner, 2026-12-04): their tiers are Starter, Growth and Professional, and from
// then on Oatmeal Farm Network (businesses selling to businesses) and Oatmeal Farmers Market (selling to the
// public) each sell their own plan. Before that, one plan covers both sites.
export const NEW_PLAN_TIERS = new Set(['starter', 'growth', 'professional']);
export const hasNewPlans = (packages) => (packages || []).some(p => NEW_PLAN_TIERS.has(p.TierKey));
export const listingBullets = (p) => [{ key: 'sites', text: PUBLIC_SITES_LINE }, ...allowanceBullets(p), ...adBullets(p)];
// One set of four plans per website for every type of business (owner, 2026-12-04): Oatmeal Farm Network's
// plans are family 'ofn', Oatmeal Farmers Market's 'ofm'. /signup-options names the families a type is offered
// ("profiles"); when that is just one of these, every type sees the same plans and a page needs no type picker.
export const ONE_SET_PROFILES = new Set(['ofn', 'ofm']);
export const isOneSetForEveryType = (options) => {
  const ps = options?.profiles || [];
  return ps.length === 1 && ONE_SET_PROFILES.has(ps[0]);
};
const TIER_TITLES = { community: 'Community', starter: 'Starter', growth: 'Growth', professional: 'Professional' };
/** A plan's name on a page with one plan set for every type: its tier ("Community", not "Farm Basic"). */
export const planTitle = (p, oneSet) => (oneSet && TIER_TITLES[p?.TierKey]) || p?.PackageName || '';
// The 2026-12 paid tiers, whose blank shared allowance means unlimited. (Community is a tier name the
// earlier plans use too, and the 2026-12 Community plan always has a number, so it is not here.)
const SHARED_CAP_TIERS = new Set(['starter', 'growth', 'professional']);
const hasSharedCap = (p) => p.MaxActiveListings != null || SHARED_CAP_TIERS.has(p.TierKey);
const allowanceBullets = (p) => LISTING_ALLOWANCES.flatMap(({ key, noun, needs, sharedCap, pooled }) => {
  if (!(key in p)) return [];
  if (pooled && hasSharedCap(p)) return [];
  if (needs && !(p.features || []).includes(needs)) return [];
  const v = p[key];
  if (sharedCap && v == null && !SHARED_CAP_TIERS.has(p.TierKey)) return [];
  if (v == null) return [{ key, text: `Unlimited ${noun}s` }];
  const n = Number(v);
  if (!(n > 0)) return [];
  return [{ key, text: `Up to ${n} ${noun}${n === 1 ? '' : 's'}` }];
});

// Whole dollars stay whole ($49); anything with cents shows two places
// ($39.20, not $39.2), e.g. a discounted price.
export const money = (n) => {
  const v = Number(n);
  if (!(v > 0)) return 'Free';
  const cents = Math.round(v * 100) % 100 !== 0;
  return `$${v.toLocaleString(undefined, { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 })}`;
};
