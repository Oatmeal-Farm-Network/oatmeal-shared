// The signed-in user's bearer token, for API calls that act on their own data
// (cart, checkout). Empty when signed out, so callers can always spread it.
export function authHeaders() {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
