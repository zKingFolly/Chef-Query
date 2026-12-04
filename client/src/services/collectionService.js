// User-owned recipe collections, backed by the API.
import { apiRequest, ApiError } from './api';

function validate(input = {}) {
  const name = String(input.name ?? '').trim();
  const description = String(input.description ?? '').trim();
  const fields = {};
  if (!name) fields.name = 'Give the collection a name.';
  else if (name.length > 60) fields.name = 'Keep the name under 60 characters.';
  if (description.length > 200) fields.description = 'Keep the description under 200 characters.';
  if (Object.keys(fields).length) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
  return { name, description };
}

export async function getCollections() {
  return apiRequest('/me/collections');
}

export async function getCollection(id) {
  return apiRequest(`/me/collections/${encodeURIComponent(id)}`);
}

export async function createCollection(input) {
  return apiRequest('/me/collections', { method: 'POST', body: JSON.stringify(validate(input)) });
}

export async function updateCollection(id, input) {
  return apiRequest(`/me/collections/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(validate(input)) });
}

export async function deleteCollection(id, { alsoRemoveFavourites = false } = {}) {
  const query = alsoRemoveFavourites ? '?alsoRemoveFavourites=true' : '';
  return apiRequest(`/me/collections/${encodeURIComponent(id)}${query}`, { method: 'DELETE' });
}

export async function addRecipeToCollection(id, recipeId) {
  return apiRequest(`/me/collections/${encodeURIComponent(id)}/recipes/${encodeURIComponent(recipeId)}`, { method: 'PUT' });
}

export async function removeRecipeFromCollection(id, recipeId) {
  return apiRequest(`/me/collections/${encodeURIComponent(id)}/recipes/${encodeURIComponent(recipeId)}`, { method: 'DELETE' });
}

export async function getCollectionIdsForRecipe(recipeId) {
  const params = new URLSearchParams({ containsRecipe: recipeId });
  return apiRequest(`/me/collections?${params}`);
}
