// MOCK auth service. Accounts and the session live in localStorage so flows can be
// exercised without a backend. Passwords are stored in plain text here ONLY because
// this is a throwaway mock. Phase 2 must hash passwords server-side and use a secure
// session (e.g. an httpOnly cookie). Do not reuse this storage approach.

import { validateEmail, validateLogin, validateSignup, hasErrors } from '../lib/validation';
import { ApiError, createId, readStore, removeStore, simulateRequest, writeStore } from './mockApi';

const USERS_KEY = 'cq-mock-users';
const SESSION_KEY = 'cq-mock-session';

const SEED_USERS = [
  {
    id: 'usr_demo',
    fullName: 'Demo Cook',
    username: 'democook',
    email: 'demo@chefquery.test',
    password: 'cookwell123',
    avatarUrl: null,
    bio: 'Testing account for the Chef Query frontend.',
    joinedAt: '2026-09-14T10:00:00.000Z',
    themePreference: null,
  },
];

function getUsers() {
  const users = readStore(USERS_KEY, null);
  if (users) return users;
  writeStore(USERS_KEY, SEED_USERS);
  return SEED_USERS;
}

function toPublicUser(user) {
  if (!user) return null;
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

function startSession(user) {
  const token = createId('tok');
  writeStore(SESSION_KEY, { userId: user.id, token });
  return { user: toPublicUser(user), token };
}

function validationError(fields) {
  return new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
}

/** Returns the signed-in user, or null. Proposed: GET /api/auth/me */
export async function getCurrentUser() {
  await simulateRequest({ latency: [120, 300], canFail: false });
  const session = readStore(SESSION_KEY, null);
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
  writeStore(USERS_KEY, [...users, user]);
  return startSession(user);
}

/** Proposed: POST /api/auth/logout -> 204 */
export async function logout() {
  await simulateRequest({ latency: [100, 250], canFail: false });
  removeStore(SESSION_KEY);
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
