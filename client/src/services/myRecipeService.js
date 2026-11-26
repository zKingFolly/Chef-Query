// MOCK create / edit / delete for the signed-in user's own recipes.
// Ownership: only the author may load a recipe for editing, update it or delete it.
import { hasErrors } from '../lib/validation';
import { isEmptyIngredient, isEmptyStep, isEmptySubstitution, validateRecipe } from '../lib/recipeValidation';
import { normalizeText } from '../lib/ingredientMatch';
import { ApiError, createId, simulateRequest } from './mockApi';
import { getRecipeRecords, readTable, requireUserId, saveRecipeRecords, writeTable } from './mockDb';
import { toRecipeDetail, toRecipeSummaries } from './recipeService';

const isBlank = (value) => value == null || String(value).trim() === '';
const toNumberOrNull = (value) => (isBlank(value) ? null : Number(value));
const clean = (value) => (isBlank(value) ? null : String(value).trim());

function uniqueSlug(title, records, ownId) {
  const base = normalizeText(title).replace(/\s+/g, '-').slice(0, 60) || 'recipe';
  let slug = base;
  for (let n = 2; records.some((record) => record.slug === slug && record.id !== ownId); n += 1) slug = `${base}-${n}`;
  return slug;
}

function findOwned(id, userId, { forEdit = false } = {}) {
  const record = getRecipeRecords().find((recipe) => recipe.id === id || (forEdit && recipe.slug === id));
  if (!record || (record.status !== 'published' && record.authorId !== userId)) {
    throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
  }
  if (record.authorId !== userId) {
    throw new ApiError('You can only edit or delete your own recipes.', { status: 403, code: 'FORBIDDEN' });
  }
  return record;
}

function validateOrThrow(input, status) {
  if (!['draft', 'published'].includes(status)) {
    throw new ApiError('Unknown recipe status.', { status: 400, code: 'VALIDATION_ERROR' });
  }
  const errors = validateRecipe(input, { status });
  if (hasErrors(errors)) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields: errors });
}

/** Turns RecipeInput into a stored record. Form-side temporary ids ("tmp-…") become real ids. */
function buildRecord(input, { id, status, authorId, existing, records }) {
  const idMap = new Map();
  const keepId = (rowId, prefix) => (rowId && !String(rowId).startsWith('tmp-') ? rowId : createId(prefix));

  const ingredients = input.ingredients.filter((row) => !isEmptyIngredient(row)).map((row) => {
    const ingredientId = keepId(row.id, 'ing');
    idMap.set(row.id, ingredientId);
    return {
      id: ingredientId,
      name: String(row.name ?? '').trim(),
      quantity: row.unit === 'to-taste' ? null : toNumberOrNull(row.quantity),
      unit: row.unit,
      note: clean(row.note),
    };
  });

  const substitutions = input.substitutions
    .filter((row) => !isEmptySubstitution(row) && idMap.has(row.ingredientId))
    .map((row) => ({
      id: keepId(row.id, 'sub'),
      ingredientId: idMap.get(row.ingredientId),
      alternative: String(row.alternative ?? '').trim(),
      note: clean(row.note),
    }));

  const steps = input.steps.filter((row) => !isEmptyStep(row)).map((row, index) => ({
    id: keepId(row.id, 'stp'),
    order: index + 1,
    text: String(row.text ?? '').trim(),
    timerMinutes: toNumberOrNull(row.timerMinutes),
    image: null,
  }));

  const prepTime = Number(input.prepTime) || 0;
  const cookTime = Number(input.cookTime) || 0;
  const now = new Date().toISOString();
  const ingredientIds = new Set(ingredients.map((ingredient) => ingredient.id));

  return {
    id,
    slug: existing?.slug ?? uniqueSlug(input.title, records, id), // slugs stay stable after creation
    title: input.title.trim(),
    description: String(input.description ?? '').trim(),
    image: input.image?.url ? { url: input.image.url, alt: clean(input.image.alt) ?? input.title.trim() } : null,
    cuisine: clean(input.cuisine) ?? 'Nigerian',
    category: input.category || null,
    difficulty: input.difficulty || null,
    prepTime,
    cookTime,
    totalTime: prepTime + cookTime,
    servings: Number(input.servings) || 1,
    ingredients,
    substitutions,
    steps,
    tips: (input.tips ?? []).map((tip) => tip.trim()).filter(Boolean),
    notes: clean(input.notes),
    dietary: input.dietary ?? [],
    allergens: input.allergens ?? [],
    // Keep any stored estimate lines that still match an ingredient; new recipes have none.
    costEstimate: existing?.costEstimate
      ? { ...existing.costEstimate, lines: existing.costEstimate.lines.filter((line) => ingredientIds.has(line.ingredientId)) }
      : null,
    status,
    authorId,
    favouriteCount: existing?.favouriteCount ?? 0,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

/**
 * Proposed: POST /api/recipes { ...RecipeInput, status } -> 201 Recipe
 * RecipeInput = { title, description, category, cuisine, difficulty, prepTime, cookTime, servings,
 *   image: { url, alt } | null, ingredients: [{ id?, name, quantity, unit, note }],
 *   substitutions: [{ id?, ingredientId, alternative, note }], steps: [{ id?, text, timerMinutes }],
 *   tips: string[], notes, dietary: string[], allergens: string[] }
 */
export async function createRecipe(input, { status }) {
  validateOrThrow(input, status);
  await simulateRequest();
  const userId = requireUserId();
  const records = getRecipeRecords();
  const record = buildRecord(input, { id: createId('rcp'), status, authorId: userId, existing: null, records });
  saveRecipeRecords([...records, record]);
  return toRecipeDetail(record);
}

/** Proposed: PUT /api/recipes/:id { ...RecipeInput, status } -> 200 Recipe. 403 if not the author. */
export async function updateRecipe(id, input, { status }) {
  validateOrThrow(input, status);
  await simulateRequest();
  const userId = requireUserId();
  const existing = findOwned(id, userId);
  const records = getRecipeRecords();
  const record = buildRecord(input, { id, status, authorId: userId, existing, records });
  saveRecipeRecords(records.map((recipe) => (recipe.id === id ? record : recipe)));
  return toRecipeDetail(record);
}

/**
 * Proposed: DELETE /api/recipes/:id -> 204. 403 if not the author.
 * Also removes the recipe from everyone's favourites and history (and collections, once built).
 */
export async function deleteRecipe(id) {
  await simulateRequest();
  const userId = requireUserId();
  findOwned(id, userId);
  saveRecipeRecords(getRecipeRecords().filter((recipe) => recipe.id !== id));
  for (const table of ['favourites', 'history']) {
    writeTable(table, readTable(table).filter((row) => row.recipeId !== id));
  }
  writeTable(
    'collections',
    readTable('collections').map((row) => ({ ...row, recipeIds: row.recipeIds.filter((recipeId) => recipeId !== id) })),
  );
}

/**
 * Proposed: GET /api/me/recipes?status=draft|published -> RecipeSummary[] (newest edit first).
 * The only list that includes drafts, and only the signed-in user's own.
 */
export async function getMyRecipes({ status } = {}) {
  await simulateRequest();
  const userId = requireUserId();
  return toRecipeSummaries(
    getRecipeRecords()
      .filter((recipe) => recipe.authorId === userId && (!status || recipe.status === status))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
}

/** Proposed: GET /api/me/recipes/:slug -> Recipe (author only; drafts included). 403/404 otherwise. */
export async function getRecipeForEdit(slug) {
  await simulateRequest();
  const userId = requireUserId();
  return toRecipeDetail(findOwned(slug, userId, { forEdit: true }));
}
