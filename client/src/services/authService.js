// API-backed auth uses an httpOnly session cookie; no token is stored in browser JS.
import { apiRequest, ApiError } from './api';
import { validateEmail, validateLogin, validateSignup, hasErrors } from '../lib/validation';

function throwValidation(fields) {
  throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
}

export async function getCurrentUser() {
  return (await apiRequest('/auth/me')).user;
}

export async function login(credentials) {
  const errors = validateLogin(credentials);
  if (hasErrors(errors)) throwValidation(errors);
  return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
}

export async function signup(details) {
  const errors = validateSignup(details);
  if (hasErrors(errors)) throwValidation(errors);
  return apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(details) });
}

export async function logout() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export async function updateProfile(patch) {
  return apiRequest('/me', { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function requestPasswordReset(email) {
  const error = validateEmail(email);
  if (error) throwValidation({ email: error });
  return apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
}
