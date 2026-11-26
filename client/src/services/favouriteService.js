// MOCK favourites. Rows: { userId, recipeId, savedAt } — unique per (userId, recipeId).
// All operations require sign-in (401 UNAUTHENTICATED otherwise).
import { ApiError, simulateRequest } from './mockApi';
import { getRecipeRecords, readTable, requireUserId, writeTable } from './mockDb';
import { normalizeText } from '../lib/ingredientMatch';
import { toRecipeSummaries } from './recipeService';

const TABLE = 'favourites';

/** Proposed: GET /api/me/favourites/ids -> string[] (recipe ids). Cheap lookup for Save buttons. */
export async function getFavouriteIds() {
  await simulateRequest({ latency: [120, 300] });
  const userId = requireUserId();
  return readTable(TABLE)
    .filter((row) => row.userId === userId)
    .map((row) => row.recipeId);
}

/**
 * Proposed: POST /api/me/favourites { recipeId } -> 201 { recipeId, savedAt } (200 if already saved).
 * Idempotent: saving twice never creates a duplicate. Only published recipes can be saved.
 */
export async function addFavourite(recipeId) {
  await simulateRequest();
  const userId = requireUserId();
  const recipe = getRecipeRecords().find((record) => record.id === recipeId && record.status === 'published');
  if (!recipe) throw new ApiError('That recipe is no longer available.', { status: 404, code: 'NOT_FOUND' });

  const rows = readTable(TABLE);
  const existing = rows.find((row) => row.userId === userId && row.recipeId === recipeId);
  if (existing) return { recipeId, savedAt: existing.savedAt };

  const row = { userId, recipeId, savedAt: new Date().toISOString() };
  writeTable(TABLE, [...rows, row]);
  return { recipeId, savedAt: row.savedAt };
}

const FAVOURITE_SORTS = {
  recent: (a, b) => b.savedAt.localeCompare(a.savedAt),
  title: (a, b) => a.recipe.title.localeCompare(b.recipe.title),
  quickest: (a, b) => a.recipe.totalTime - b.recipe.totalTime,
};

/**
 * Proposed: GET /api/me/favourites?q&sort=recent|title|quickest
 * -> [{ recipe: RecipeSummary, savedAt }]. Recipes that are no longer published are left out.
 */
export async function getFavourites({ q = '', sort = 'recent' } = {}) {
  await simulateRequest();
  const userId = requireUserId();
  const rows = readTable(TABLE).filter((row) => row.userId === userId);
  const records = getRecipeRecords();
  const byId = new Map(toRecipeSummaries(records.filter((record) => record.status === 'published')).map((r) => [r.id, r]));
  const query = normalizeText(q);
  return rows
    .filter((row) => byId.has(row.recipeId))
    .map((row) => ({ recipe: byId.get(row.recipeId), savedAt: row.savedAt }))
    .filter(({ recipe }) => !query || normalizeText(`${recipe.title} ${recipe.description}`).includes(query))
    .sort(FAVOURITE_SORTS[sort] ?? FAVOURITE_SORTS.recent);
}

/** Proposed: DELETE /api/me/favourites/:recipeId -> 204 (also 204 if it was not saved). */
export async function removeFavourite(recipeId) {
  await simulateRequest();
  const userId = requireUserId();
  writeTable(
    TABLE,
    readTable(TABLE).filter((row) => !(row.userId === userId && row.recipeId === recipeId)),
  );
}
