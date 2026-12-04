// Author-owned recipe operations backed by the API.
import { apiRequest, ApiError } from './api';
import { hasErrors } from '../lib/validation';
import { isEmptyIngredient, isEmptyStep, isEmptySubstitution, validateRecipe } from '../lib/recipeValidation';

function validateOrThrow(input, status) {
  const fields = validateRecipe(input, { status });
  if (hasErrors(fields)) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
}

// Keep fast client validation and remove completely blank form rows. Server validation remains authoritative.
function cleanInput(input) {
  return {
    ...input,
    ingredients: (input.ingredients ?? []).filter((row) => !isEmptyIngredient(row)),
    substitutions: (input.substitutions ?? []).filter((row) => !isEmptySubstitution(row)),
    steps: (input.steps ?? []).filter((row) => !isEmptyStep(row)),
  };
}

export async function createRecipe(input, { status }) {
  validateOrThrow(input, status);
  return apiRequest('/recipes', { method: 'POST', body: JSON.stringify({ ...cleanInput(input), status }) });
}

export async function updateRecipe(id, input, { status }) {
  validateOrThrow(input, status);
  return apiRequest(`/recipes/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ ...cleanInput(input), status }) });
}

export async function deleteRecipe(id) {
  return apiRequest(`/recipes/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getMyRecipes({ status } = {}) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest(`/recipes/me/recipes${query}`);
}

export async function getRecipeForEdit(slug) {
  return apiRequest(`/recipes/me/recipes/${encodeURIComponent(slug)}`);
}
