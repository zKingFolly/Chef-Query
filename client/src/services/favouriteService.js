// Favourites are private MongoDB records owned by the active cookie session.
import { apiRequest } from './api';

export async function getFavouriteIds() {
  return apiRequest('/me/favourites/ids');
}

export async function addFavourite(recipeId) {
  return apiRequest('/me/favourites', { method: 'POST', body: JSON.stringify({ recipeId }) });
}

export async function getFavourites({ q = '', sort = 'recent' } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  params.set('sort', sort);
  return apiRequest(`/me/favourites?${params}`);
}

export async function removeFavourite(recipeId) {
  return apiRequest(`/me/favourites/${encodeURIComponent(recipeId)}`, { method: 'DELETE' });
}
