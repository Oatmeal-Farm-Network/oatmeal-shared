// A business's logo or header picture at the size it is shown (backend app/routers/image_sizes.py).
//
// Members' logos are often far bigger than the box they sit in (one was 6 MB for a box 140 px tall). The API
// makes a copy no larger than the box, in the same format and without visible loss (PNG and WebP pixel-exact,
// JPEG at quality 95 with full colour detail), never larger than the original, and keeps it.
//
//   const img = businessImage(ranch.business_id, ranch.logo, { h: 140 });
//   <img src={img.src} srcSet={img.srcSet} onError={withOriginal(ranch.logo, oldOnError)} ... />
//
// The browser picks 1x, 2x or 3x the box for the screen. If the resized copy fails, the image falls back to the
// original address (what the page showed before), then to the page's own onError.
const API_URL = import.meta.env.VITE_API_URL || '';
// The sizes the API makes (app/image_sizes.STEPS); a box is rounded up, never down.
const STEPS = [64, 96, 128, 160, 200, 240, 280, 320, 360, 400, 480, 560, 640, 720, 800, 960, 1200, 1600, 2000];
const stepUp = (n) => STEPS.find((s) => s >= n) || null;

/** { src, srcSet } for the image in a box of w x h CSS pixels (either may be left out); fit 'cover' for boxes
 *  that crop (object-fit: cover). Just { src: url } when it cannot be resized (no id, not https, no API). */
export function businessImage(businessId, url, { w, h, fit = 'contain' } = {}) {
  if (!url || !businessId || !API_URL || !/^https:\/\//i.test(url) || (!w && !h)) return { src: url };
  const at = (k) => {
    const q = new URLSearchParams({ src: url });
    if (w) { const s = stepUp(Math.ceil(w * k)); if (!s) return null; q.set('w', String(s)); }
    if (h) { const s = stepUp(Math.ceil(h * k)); if (!s) return null; q.set('h', String(s)); }
    if (fit !== 'contain') q.set('fit', fit);
    return `${API_URL}/api/img/business/${encodeURIComponent(businessId)}?${q}`;
  };
  const sizes = [[at(1), '1x'], [at(2), '2x'], [at(3), '3x']].filter(([u]) => u);
  if (!sizes.length) return { src: url };
  return { src: (sizes[1] || sizes[0])[0], srcSet: sizes.map(([u, d]) => `${u} ${d}`).join(', ') };
}

/** onError for such an image: the first failure shows the original address instead; after that, `then` runs (the
 *  page's own handling of a missing image), if given. */
export function withOriginal(url, then) {
  return (e) => {
    const el = e.currentTarget;
    if (url && el.dataset.sizedFailed !== '1' && el.getAttribute('src') !== url) {
      el.dataset.sizedFailed = '1';
      el.removeAttribute('srcset');
      el.src = url;
      return;
    }
    if (then) then(e);
  };
}
