// MOCK history (Me → History).
// Rows: { id, userId, type: 'view', recipeId, at } | { id, userId, type: 'search', query, at }
// Signed-out visitors keep no history, so recording is a silent no-op for them.
// Privacy: only the query text and time are stored for searches; repeats move to the top.
import { createId, simulateRequest } from './mockApi';
import { getRecipeRecords, getSession, readTable, requireUserId, writeTable } from './mockDb';
import { toRecipeSummaries } from './recipeService';

const TABLE = 'history';
const LIMITS = { view: 50, search: 30 };

/** Adds an entry, removing an equal older one and trimming the oldest beyond the limit. */
function record(userId, entry, isSame) {
  const rows = readTable(TABLE).filter((row) => !(row.userId === userId && row.type === entry.type && isSame(row)));
  const mine = rows.filter((row) => row.userId === userId && row.type === entry.type);
  const overflow = new Set(mine.slice(0, Math.max(0, mine.length - (LIMITS[entry.type] - 1))).map((row) => row.id));
  writeTable(TABLE, [
    ...rows.filter((row) => !overflow.has(row.id)),
    { id: createId('hst'), userId, ...entry, at: new Date().toISOString() },
  ]);
}

/** Proposed: POST /api/me/history/views { recipeId } -> 204 */
export async function recordRecipeView(recipeId) {
  const session = getSession();
  if (!session) return;
  await simulateRequest({ latency: [50, 150], canFail: false });
  record(session.userId, { type: 'view', recipeId }, (row) => row.recipeId === recipeId);
}

/** Proposed: POST /api/me/history/searches { query } -> 204 (queries are trimmed, max 100 chars) */
export async function recordSearch(query) {
  const session = getSession();
  const clean = String(query ?? '').trim().slice(0, 100);
  if (!session || !clean) return;
  await simulateRequest({ latency: [50, 150], canFail: false });
  record(session.userId, { type: 'search', query: clean }, (row) => row.query.toLowerCase() === clean.toLowerCase());
}

/**
 * Proposed: GET /api/me/history
 * -> { views: [{ id, at, recipe: RecipeSummary }], searches: [{ id, at, query }] } newest first.
 * Views of recipes that are no longer published are skipped.
 */
export async function getHistory() {
  await simulateRequest();
  const userId = requireUserId();
  const rows = readTable(TABLE)
    .filter((row) => row.userId === userId)
    .sort((a, b) => b.at.localeCompare(a.at));
  const published = getRecipeRecords().filter((recipe) => recipe.status === 'published');
  const summaries = new Map(toRecipeSummaries(published).map((summary) => [summary.id, summary]));
  return {
    views: rows
      .filter((row) => row.type === 'view' && summaries.has(row.recipeId))
      .map((row) => ({ id: row.id, at: row.at, recipe: summaries.get(row.recipeId) })),
    searches: rows.filter((row) => row.type === 'search').map((row) => ({ id: row.id, at: row.at, query: row.query })),
  };
}

/** Proposed: DELETE /api/me/history/:id -> 204 */
export async function removeHistoryEntry(id) {
  await simulateRequest({ latency: [100, 250] });
  const userId = requireUserId();
  writeTable(TABLE, readTable(TABLE).filter((row) => !(row.userId === userId && row.id === id)));
}

/** Proposed: DELETE /api/me/history?type=view|search -> 204 */
export async function clearHistory(type) {
  await simulateRequest({ latency: [100, 250] });
  const userId = requireUserId();
  writeTable(TABLE, readTable(TABLE).filter((row) => !(row.userId === userId && row.type === type)));
}
