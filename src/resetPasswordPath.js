import { emailFromLink } from './emailFromLink';

// Where a "Reset Your Password" button goes: the reset page, carrying the address the member has
// already typed into the sign-in form (when it looks like an email) so they don't type it again.
export function resetPasswordPath(entered) {
  const email = emailFromLink(new URLSearchParams({ email: entered || '' }));
  return email ? `/forgot-password?email=${encodeURIComponent(email)}` : '/forgot-password';
}
