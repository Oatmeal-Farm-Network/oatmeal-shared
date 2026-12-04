// Send the signed-in user's bearer token on every request to our own APIs.
//
// Hundreds of fetch() calls were written without an Authorization header, so
// the backend couldn't require sign-in on the routes they hit without breaking
// those pages. Adding the header here covers every call, present and future.
// It never overrides a header a call sets itself, and never sends the token
// anywhere but our API hosts (or same-origin /api, /auth, /saige, /cm paths).

const OUR_API_BASES = [
  import.meta.env.VITE_API_URL,
  import.meta.env.VITE_SAIGE_API_URL,
  import.meta.env.VITE_CROP_API_URL,
  // Precision ag (fields, field health) and livestock run as their own
  // services and require sign-in too; without these the Fields page got 401.
  import.meta.env.VITE_OATSENSE_API_URL,
  import.meta.env.VITE_LIVESTOCK_API_URL,
];

const ourOrigins = new Set(
  OUR_API_BASES.filter(Boolean).map((u) => {
    try { return new URL(u, window.location.origin).origin; } catch { return null; }
  }).filter((o) => o && o !== window.location.origin),
);

const SAME_ORIGIN_API = /^\/(api|auth|saige|cm)(\/|$)/;

function isOurApi(rawUrl) {
  let url;
  try { url = new URL(rawUrl, window.location.href); } catch { return false; }
  if (url.origin === window.location.origin) return SAME_ORIGIN_API.test(url.pathname);
  return ourOrigins.has(url.origin);
}

function currentToken() {
  try {
    return localStorage.getItem('access_token') || localStorage.getItem('AccessToken') || '';
  } catch {
    return '';
  }
}

// A sign-in works only with the backend that gave it: development and production sign theirs with different keys.
// A site that calls this (Oatmeal Farmers Market, with 'ofm_api') signs whoever was signed in out, once, when it is
// moved to another backend, instead of looking signed in on pages that answer nothing. (The same keys the header's
// sign-out clears.)
export function signOutWhenApiChanges(storageKey) {
  try {
    const API = import.meta.env.VITE_API_URL || '';
    if (localStorage.getItem(storageKey) !== API) {
      ['access_token', 'people_id', 'first_name', 'last_name', 'access_level',
        'AccessToken', 'PeopleID', 'PeopleFirstName', 'PeopleLastName', 'AccessLevel', 'selected_business_id']
        .forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(storageKey, API);
    }
  } catch { /* storage blocked: nobody is signed in */ }
}

// The sign-in header for one of our own addresses; nothing for any other.
export function authHeadersFor(url) {
  const token = currentToken();
  return token && isOurApi(url) ? { Authorization: `Bearer ${token}` } : {};
}

if (typeof window !== 'undefined' && window.fetch && !window.fetch.__ofnAuth) {
  const originalFetch = window.fetch.bind(window);
  const authFetch = (input, init) => {
    const token = currentToken();
    if (!token) return originalFetch(input, init);
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url;
    if (!rawUrl || !isOurApi(rawUrl)) return originalFetch(input, init);

    const base = init?.headers ?? (input instanceof Request ? input.headers : undefined);
    const headers = new Headers(base);
    if (headers.has('Authorization')) return originalFetch(input, init);
    headers.set('Authorization', `Bearer ${token}`);
    return originalFetch(input, { ...(init || {}), headers });
  };
  authFetch.__ofnAuth = true;
  window.fetch = authFetch;
}
