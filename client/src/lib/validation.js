// Shared by forms (instant feedback) and mock services (server-like validation).
// Phase 2: mirror these rules on the server; the server remains the authority.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export const PASSWORD_MIN = 8;

export function validateEmail(email = '') {
  const value = email.trim();
  if (!value) return 'Enter your email address.';
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address, like ada@example.com.';
  return null;
}

export function validateUsername(username = '') {
  const handle = username.trim().toLowerCase();
  if (!handle) return 'Choose a username.';
  if (!USERNAME_RE.test(handle)) return 'Use 3–20 lowercase letters, numbers or underscores.';
  return null;
}

export function validateLogin({ email = '', password = '' }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export function validateSignup({ fullName = '', username = '', email = '', password = '' }) {
  const errors = {};
  const name = fullName.trim();
  if (!name) errors.fullName = 'Enter your full name.';
  else if (name.length < 2) errors.fullName = 'Name must be at least 2 characters.';

  const usernameError = validateUsername(username);
  if (usernameError) errors.username = usernameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) errors.password = 'Create a password.';
  else if (password.length < PASSWORD_MIN) errors.password = `Use at least ${PASSWORD_MIN} characters.`;

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
