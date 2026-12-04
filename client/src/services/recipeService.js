// Recipe discovery and authoring use the API.
import { apiRequest } from './api';

function paramsFrom(values = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value == null || value === '') continue;
    params.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  return params.toString();
}

/** GET /api/recipes; returns a paged RecipeSummary result. */
export async function getRecipes(options = {}) {
  return apiRequest(`/recipes?${paramsFrom(options)}`);
}

/** GET /api/recipes/featured?limit */
export async function getFeaturedRecipes({ limit = 8 } = {}) {
  return apiRequest(`/recipes/featured?${paramsFrom({ limit })}`);
}

/** POST /api/recipes/by-ingredients */
export async function findRecipesByIngredients({ ingredients = [], maxTime } = {}) {
  return apiRequest('/recipes/by-ingredients', { method: 'POST', body: JSON.stringify({ ingredients, maxTime }) });
}

/** GET /api/recipes/budget?budget&servings&maxTime */
export async function getBudgetMeals({ budget, servings, maxTime } = {}) {
  return apiRequest(`/recipes/budget?${paramsFrom({ budget, servings, maxTime })}`);
}

/** GET /api/recipes/facets */
export async function getRecipeFacets() {
  return apiRequest('/recipes/facets');
}

/** GET /api/recipes/:slug. Drafts are returned only to their owner by the server. */
export async function getRecipeBySlug(slug) {
  return apiRequest(`/recipes/${encodeURIComponent(slug)}`);
}
