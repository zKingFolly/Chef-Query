// MOCK auth service. Accounts and the session live in localStorage so flows can be
// exercised without a backend. Passwords are stored in plain text here ONLY because
// this is a throwaway mock. Phase 2 must hash passwords server-side and use a secure
// session (e.g. an httpOnly cookie). Do not reuse this storage approach.

import { validateEmail, validateLogin, validateSignup, validateUsername, hasErrors } from '../lib/validation';
import { ApiError, createId, simulateRequest } from './mockApi';
import { clearSession, getSession, getUserRecords as getUsers, saveUserRecords, setSession } from './mockDb';

function toPublicUser(user) {
  if (!user) return null;
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

function startSession(user) {
  const token = createId('tok');
  setSession({ userId: user.id, token });
  return { user: toPublicUser(user), token };
}

function validationError(fields) {
  return new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
}

/** Returns the signed-in user, or null. Proposed: GET /api/auth/me */
export async function getCurrentUser() {
  await simulateRequest({ latency: [120, 300], canFail: false });
  const session = getSession();
  if (!session) return null;
  return toPublicUser(getUsers().find((u) => u.id === session.userId));
}

/** Proposed: POST /api/auth/login -> 200 { user, token } */
export async function login({ email, password }) {
  const errors = validateLogin({ email, password });
  if (hasErrors(errors)) throw validationError(errors);

  await simulateRequest();
  const user = getUsers().find((u) => u.email === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    throw new ApiError('That email and password do not match an account.', {
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
  }
  return startSession(user);
}

/** Proposed: POST /api/auth/signup -> 201 { user, token } */
export async function signup({ fullName, username, email, password }) {
  const errors = validateSignup({ fullName, username, email, password });
  if (hasErrors(errors)) throw validationError(errors);

  await simulateRequest();
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const conflicts = {};
  if (users.some((u) => u.email === normalizedEmail)) conflicts.email = 'An account with this email already exists.';
  if (users.some((u) => u.username === normalizedUsername)) conflicts.username = 'That username is taken.';
  if (hasErrors(conflicts)) {
    throw new ApiError('Some details are already in use.', { status: 409, code: 'CONFLICT', fields: conflicts });
  }

  const user = {
    id: createId('usr'),
    fullName: fullName.trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    avatarUrl: null,
    bio: '',
    joinedAt: new Date().toISOString(),
    themePreference: null,
  };
  saveUserRecords([...users, user]);
  return startSession(user);
}

/**
 * Proposed: PATCH /api/me { fullName?, username?, bio?, avatarUrl?, themePreference? } -> 200 { user }
 * Only the fields sent are changed. 409 if the username is taken.
 */
export async function updateProfile(patch) {
  const { userId } = getSession() ?? {};
  if (!userId) throw new ApiError('Sign in to do that.', { status: 401, code: 'UNAUTHENTICATED' });
  const users = getUsers();
  const current = users.find((u) => u.id === userId);
  const next = { ...current };
  const fields = {};

  if ('fullName' in patch) {
    const name = String(patch.fullName ?? '').trim();
    if (name.length < 2) fields.fullName = 'Name must be at least 2 characters.';
    next.fullName = name;
  }
  if ('username' in patch) {
    const handle = String(patch.username ?? '').trim().toLowerCase();
    const error = validateUsername(handle);
    if (error) fields.username = error;
    else if (users.some((u) => u.id !== userId && u.username === handle)) fields.username = 'That username is taken.';
    next.username = handle;
  }
  if ('bio' in patch) {
    const bio = String(patch.bio ?? '').trim();
    if (bio.length > 200) fields.bio = 'Keep your bio under 200 characters.';
    next.bio = bio;
  }
  if ('avatarUrl' in patch) next.avatarUrl = patch.avatarUrl || null;
  if ('themePreference' in patch) {
    if (![null, 'dark', 'light', 'charcoal'].includes(patch.themePreference)) fields.themePreference = 'Unknown theme.';
    next.themePreference = patch.themePreference;
  }
  if (hasErrors(fields)) {
    const conflict = fields.username === 'That username is taken.';
    throw new ApiError(conflict ? 'That username is taken.' : 'Check the highlighted fields.', {
      status: conflict ? 409 : 400,
      code: conflict ? 'CONFLICT' : 'VALIDATION_ERROR',
      fields,
    });
  }

  await simulateRequest();
  saveUserRecords(users.map((u) => (u.id === userId ? next : u)));
  return { user: toPublicUser(next) };
}

/** Proposed: POST /api/auth/logout -> 204 */
export async function logout() {
  await simulateRequest({ latency: [100, 250], canFail: false });
  clearSession();
}

/**
 * Proposed: POST /api/auth/forgot-password -> 202
 * Always resolves with the same message so the response never reveals whether an
 * account exists. The email delivery provider is still an open decision.
 */
export async function requestPasswordReset(email) {
  const error = validateEmail(email);
  if (error) throw validationError({ email: error });
  await simulateRequest();
  return { message: 'If an account exists for that email, we have sent instructions to reset the password.' };
}
