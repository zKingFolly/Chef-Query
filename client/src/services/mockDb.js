// MOCK persistence: seed data copied into localStorage so later mutations (signups, new
// recipes, favourites) survive reloads. Bump SEED_VERSION when seed files change;
// records created in the browser (ids not in the seed) are kept across re-seeds.
import { SEED_USERS } from './data/users';
import { SEED_RECIPES } from './data/recipes';
import { ApiError, readStore, removeStore, writeStore } from './mockApi';

const SEED_VERSION = 3;
const KEYS = {
  version: 'cq-mock-version',
  users: 'cq-mock-users',
  recipes: 'cq-mock-recipes',
  session: 'cq-mock-session',
};

/* ---------- Session (mock stand-in for the server reading an auth cookie) ---------- */

export function getSession() {
  return readStore(KEYS.session, null);
}

export function setSession(session) {
  writeStore(KEYS.session, session);
}

export function clearSession() {
  removeStore(KEYS.session);
}

/** The signed-in user's id, or a 401 ApiError (what protected endpoints return). */
export function requireUserId() {
  const session = getSession();
  if (!session) throw new ApiError('Sign in to do that.', { status: 401, code: 'UNAUTHENTICATED' });
  return session.userId;
}

/* ---------- Per-user collections stored as flat arrays (favourites, history, …) ---------- */

export function readTable(name) {
  return readStore(`cq-mock-${name}`, []);
}

export function writeTable(name, rows) {
  writeStore(`cq-mock-${name}`, rows);
}

function mergeSeed(seed, existing) {
  const seedIds = new Set(seed.map((record) => record.id));
  return [...seed, ...(existing ?? []).filter((record) => !seedIds.has(record.id))];
}

function ensureSeeded() {
  if (readStore(KEYS.version, 0) === SEED_VERSION) return;
  writeStore(KEYS.users, mergeSeed(SEED_USERS, readStore(KEYS.users, [])));
  writeStore(KEYS.recipes, mergeSeed(SEED_RECIPES, readStore(KEYS.recipes, [])));
  writeStore(KEYS.version, SEED_VERSION);
}

export function getUserRecords() {
  ensureSeeded();
  return readStore(KEYS.users, SEED_USERS);
}

export function saveUserRecords(users) {
  writeStore(KEYS.users, users);
}

export function getRecipeRecords() {
  ensureSeeded();
  return readStore(KEYS.recipes, SEED_RECIPES);
}

export function saveRecipeRecords(recipes) {
  writeStore(KEYS.recipes, recipes);
}
