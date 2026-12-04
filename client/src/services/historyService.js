// History is optional for signed-out visitors; the API 401 is treated as a no-op for writes.
import { apiRequest } from './api';

async function record(path, body) {
  try { await apiRequest(path, { method: 'POST', body: JSON.stringify(body) }); }
  catch (error) { if (error.status !== 401) throw error; }
}

export async function recordRecipeView(recipeId) {
  return record('/me/history/views', { recipeId });
}

export async function recordSearch(query) {
  const clean = String(query ?? '').trim().slice(0, 100);
  if (clean) return record('/me/history/searches', { query: clean });
}

export async function getHistory() {
  return apiRequest('/me/history');
}

export async function removeHistoryEntry(id) {
  return apiRequest(`/me/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function clearHistory(type) {
  return apiRequest(`/me/history?type=${encodeURIComponent(type)}`, { method: 'DELETE' });
}
