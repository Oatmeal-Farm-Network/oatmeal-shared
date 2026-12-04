// A ?next= value is only followed when it's a path on this site, so a crafted
// link can't send someone to another site after they sign in or sign up.
export function safeNext(value) {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}
