// An email address carried in a link (?email=...), for members who arrive from an email we sent
// them and for the sign-in pages' "Reset Your Password" button (resetPasswordPath.js). Only
// something shaped like an address is used; the form field stays editable.
export function emailFromLink(params) {
  // index.html takes it out of the address before any other script runs, and leaves it here.
  const kept = typeof window !== 'undefined' && window.__linkEmail;
  const e = (params.get('email') || (kept && kept.path === window.location.pathname ? kept.email : '') || '').trim();
  return e.length <= 254 && /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(e) ? e : '';
}
