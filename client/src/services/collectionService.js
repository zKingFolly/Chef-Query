// MOCK collections (Feature H). Rows: { id, userId, name, description, recipeIds[], createdAt, updatedAt }.
// Rules from the spec:
// - a recipe can be in several collections, but never twice in the same one;
// - adding to a collection also saves the recipe to Favourites ("Favourites stays connected");
// - deleting a collection never deletes recipes, and only removes them from Favourites
//   when the user explicitly asks (alsoRemoveFavourites).
// All operations: signed in; only your own collections (others' ids behave as 404).
import { ApiError, createId, simulateRequest } from './mockApi';
import { getRecipeRecords, readTable, requireUserId, writeTable } from './mockDb';
import { toRecipeSummaries } from './recipeService';

const TABLE = 'collections';

function validate({ name = '', description = '' }) {
  const fields = {};
  const trimmed = name.trim();
  if (!trimmed) fields.name = 'Give the collection a name.';
  else if (trimmed.length > 60) fields.name = 'Keep the name under 60 characters.';
  if (description.trim().length > 200) fields.description = 'Keep the description under 200 characters.';
  if (Object.keys(fields).length) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
  return { name: trimmed, description: description.trim() };
}

function mine(userId) {
  return readTable(TABLE).filter((row) => row.userId === userId);
}

function findMine(id, userId) {
  const row = readTable(TABLE).find((collection) => collection.id === id && collection.userId === userId);
  if (!row) throw new ApiError('We could not find that collection.', { status: 404, code: 'NOT_FOUND' });
  return row;
}

function assertNameFree(name, userId, exceptId) {
  const taken = mine(userId).some((row) => row.id !== exceptId && row.name.toLowerCase() === name.toLowerCase());
  if (taken) throw new ApiError('You already have a collection with that name.', { status: 409, code: 'CONFLICT', fields: { name: 'You already have a collection with that name.' } });
}

function save(row) {
  writeTable(TABLE, readTable(TABLE).map((existing) => (existing.id === row.id ? row : existing)));
}

/** Published recipes in a collection, in the order they were added (newest first). */
function recipesOf(row) {
  const records = getRecipeRecords();
  const published = row.recipeIds
    .map((id) => records.find((record) => record.id === id && record.status === 'published'))
    .filter(Boolean)
    .reverse();
  return toRecipeSummaries(published);
}

function toCollection(row) {
  const recipes = recipesOf(row);
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    recipeCount: recipes.length,
    coverRecipes: recipes.slice(0, 3),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** Proposed: GET /api/me/collections -> Collection[] (most recently updated first) */
export async function getCollections() {
  await simulateRequest();
  const userId = requireUserId();
  return mine(userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(toCollection);
}

/** Proposed: GET /api/me/collections/:id -> Collection & { recipes: RecipeSummary[] } */
export async function getCollection(id) {
  await simulateRequest();
  const row = findMine(id, requireUserId());
  return { ...toCollection(row), recipes: recipesOf(row) };
}

/** Proposed: POST /api/me/collections { name, description } -> 201 Collection. 409 if the name exists. */
export async function createCollection(input) {
  const values = validate(input);
  await simulateRequest();
  const userId = requireUserId();
  assertNameFree(values.name, userId);
  const now = new Date().toISOString();
  const row = { id: createId('col'), userId, ...values, recipeIds: [], createdAt: now, updatedAt: now };
  writeTable(TABLE, [...readTable(TABLE), row]);
  return toCollection(row);
}

/** Proposed: PATCH /api/me/collections/:id { name, description } -> 200 Collection */
export async function updateCollection(id, input) {
  const values = validate(input);
  await simulateRequest();
  const userId = requireUserId();
  const row = findMine(id, userId);
  assertNameFree(values.name, userId, id);
  const updated = { ...row, ...values, updatedAt: new Date().toISOString() };
  save(updated);
  return toCollection(updated);
}

/**
 * Proposed: DELETE /api/me/collections/:id?alsoRemoveFavourites=true -> 204
 * Recipes are never deleted. Favourites are only touched when the user explicitly opts in.
 */
export async function deleteCollection(id, { alsoRemoveFavourites = false } = {}) {
  await simulateRequest();
  const userId = requireUserId();
  const row = findMine(id, userId);
  writeTable(TABLE, readTable(TABLE).filter((collection) => collection.id !== id));
  if (alsoRemoveFavourites) {
    const remove = new Set(row.recipeIds);
    writeTable('favourites', readTable('favourites').filter((fav) => !(fav.userId === userId && remove.has(fav.recipeId))));
  }
}

/**
 * Proposed: PUT /api/me/collections/:id/recipes/:recipeId -> 200 { added: boolean }
 * Idempotent: already-present recipes are not duplicated (added: false). Also saves to Favourites.
 */
export async function addRecipeToCollection(id, recipeId) {
  await simulateRequest({ latency: [150, 400] });
  const userId = requireUserId();
  const row = findMine(id, userId);
  if (!getRecipeRecords().some((record) => record.id === recipeId && record.status === 'published')) {
    throw new ApiError('That recipe is no longer available.', { status: 404, code: 'NOT_FOUND' });
  }
  const favourites = readTable('favourites');
  if (!favourites.some((fav) => fav.userId === userId && fav.recipeId === recipeId)) {
    writeTable('favourites', [...favourites, { userId, recipeId, savedAt: new Date().toISOString() }]);
  }
  if (row.recipeIds.includes(recipeId)) return { added: false };
  save({ ...row, recipeIds: [...row.recipeIds, recipeId], updatedAt: new Date().toISOString() });
  return { added: true };
}

/** Proposed: DELETE /api/me/collections/:id/recipes/:recipeId -> 204 (Favourites unchanged) */
export async function removeRecipeFromCollection(id, recipeId) {
  await simulateRequest({ latency: [150, 400] });
  const row = findMine(id, requireUserId());
  save({ ...row, recipeIds: row.recipeIds.filter((existing) => existing !== recipeId), updatedAt: new Date().toISOString() });
}

/** Proposed: GET /api/me/collections?containsRecipe=:recipeId -> string[] (collection ids) */
export async function getCollectionIdsForRecipe(recipeId) {
  await simulateRequest({ latency: [120, 300] });
  return mine(requireUserId())
    .filter((row) => row.recipeIds.includes(recipeId))
    .map((row) => row.id);
}
