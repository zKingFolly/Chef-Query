// MOCK recipe service. Signatures and return shapes are the contract in HANDOFF.md §6;
// Phase 2 replaces the bodies with API calls and keeps the shapes.
import { MAX_BUDGET } from '../lib/budget';
import { getCategoryLabel } from '../lib/categories';
import { ingredientMatches, normalizeText } from '../lib/ingredientMatch';
import { ApiError, simulateRequest } from './mockApi';
import { getRecipeRecords, getUserRecords } from './mockDb';

const SORTS = {
  popular: (a, b) => b.favouriteCount - a.favouriteCount,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
};

const MAX_SERVINGS = 24;

function publishedRecipes({ maxTime } = {}) {
  return getRecipeRecords().filter(
    (recipe) => recipe.status === 'published' && (!maxTime || recipe.totalTime <= maxTime),
  );
}

const roundTo10 = (value) => Math.round(value / 10) * 10;

function toAuthor(user) {
  if (!user) return { id: null, fullName: 'Former member', username: null, avatarUrl: null };
  return { id: user.id, fullName: user.fullName, username: user.username, avatarUrl: user.avatarUrl };
}

function authorLookup() {
  const users = getUserRecords();
  return (id) => toAuthor(users.find((user) => user.id === id));
}

/** RecipeSummary: the card-sized shape used by lists. */
function toSummary(recipe, getAuthor) {
  return {
    id: recipe.id,
    slug: recipe.slug,
    title: recipe.title,
    description: recipe.description,
    image: recipe.image,
    cuisine: recipe.cuisine,
    category: recipe.category,
    difficulty: recipe.difficulty,
    totalTime: recipe.totalTime,
    servings: recipe.servings,
    dietary: recipe.dietary,
    status: recipe.status,
    author: getAuthor(recipe.authorId),
    createdAt: recipe.createdAt,
  };
}

function searchableText(recipe) {
  return normalizeText(
    [
      recipe.title,
      recipe.description,
      recipe.cuisine,
      getCategoryLabel(recipe.category),
      ...recipe.ingredients.map((ingredient) => ingredient.name),
    ].join(' '),
  );
}

function matchesQuery(recipe, query) {
  const tokens = normalizeText(query).split(' ').filter(Boolean);
  if (!tokens.length) return true;
  const haystack = searchableText(recipe);
  return tokens.every((token) => haystack.includes(token));
}

function matchesCategory(recipe, category) {
  return recipe.category === category || recipe.dietary.includes(category);
}

function hasIngredient(recipe, name) {
  return recipe.ingredients.some((ingredient) => ingredientMatches(name, ingredient.name));
}

/**
 * Search published recipes.
 * Proposed: GET /api/recipes?q&category&cuisine&difficulty&maxTime&ingredients&sort&page&limit
 * @param {object} params
 * @param {string}   [params.q]           matches title, description, cuisine, category and ingredient names (all words must match)
 * @param {string}   [params.category]    category slug (also matches dietary tags, e.g. "vegetarian")
 * @param {string}   [params.cuisine]     e.g. "Nigerian"
 * @param {string}   [params.difficulty]  "easy" | "medium" | "hard"
 * @param {number}   [params.maxTime]     max total minutes
 * @param {string[]} [params.ingredients] recipe must contain every listed ingredient
 * @param {string}   [params.sort]        "popular" (default) | "newest" | "oldest"
 * @returns {Promise<{ items: RecipeSummary[], total: number, page: number, limit: number, totalPages: number }>}
 */
export async function getRecipes({
  q = '',
  category,
  cuisine,
  difficulty,
  maxTime,
  ingredients = [],
  sort = 'popular',
  page = 1,
  limit = 12,
} = {}) {
  await simulateRequest();
  const getAuthor = authorLookup();

  const matches = getRecipeRecords()
    .filter((recipe) => recipe.status === 'published')
    .filter((recipe) => matchesQuery(recipe, q))
    .filter((recipe) => !category || matchesCategory(recipe, category))
    .filter((recipe) => !cuisine || recipe.cuisine === cuisine)
    .filter((recipe) => !difficulty || recipe.difficulty === difficulty)
    .filter((recipe) => !maxTime || recipe.totalTime <= maxTime)
    .filter((recipe) => ingredients.every((name) => hasIngredient(recipe, name)))
    .sort(SORTS[sort] ?? SORTS.popular);

  const safeLimit = Math.min(Math.max(1, limit), 48);
  const totalPages = Math.max(1, Math.ceil(matches.length / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeLimit;

  return {
    items: matches.slice(start, start + safeLimit).map((recipe) => toSummary(recipe, getAuthor)),
    total: matches.length,
    page: safePage,
    limit: safeLimit,
    totalPages,
  };
}

/**
 * Proposed: GET /api/recipes/featured?limit
 * Mock rule: most-favourited published recipes. Phase 2 may switch to editorial picks.
 * @returns {Promise<RecipeSummary[]>}
 */
export async function getFeaturedRecipes({ limit = 8 } = {}) {
  await simulateRequest();
  const getAuthor = authorLookup();
  return getRecipeRecords()
    .filter((recipe) => recipe.status === 'published')
    .sort(SORTS.popular)
    .slice(0, limit)
    .map((recipe) => toSummary(recipe, getAuthor));
}

/**
 * What's In My Kitchen? (Feature A)
 * Proposed: POST /api/recipes/by-ingredients { ingredients: string[], maxTime? }
 * Returns recipes using at least one of the given ingredients, ranked by how many of the
 * user's ingredients they use, then fewest missing, then popularity.
 * Nothing is assumed: every recipe ingredient the user did not list (even salt or water) is `missing`.
 * @returns {Promise<{ items: Array<{ recipe: RecipeSummary, usedIngredients: string[],
 *   matched: string[], missing: string[], totalIngredients: number }> }>}
 */
export async function findRecipesByIngredients({ ingredients = [], maxTime } = {}) {
  const terms = ingredients.map((term) => term.trim()).filter(Boolean);
  if (!terms.length) {
    throw new ApiError('Add at least one ingredient.', {
      status: 400,
      code: 'VALIDATION_ERROR',
      fields: { ingredients: 'Add at least one ingredient.' },
    });
  }
  await simulateRequest();
  const getAuthor = authorLookup();

  return {
    items: publishedRecipes({ maxTime })
      .map((recipe) => {
        const matched = [];
        const missing = [];
        const used = new Set();
        for (const ingredient of recipe.ingredients) {
          const term = terms.find((candidate) => ingredientMatches(candidate, ingredient.name));
          if (term) {
            matched.push(ingredient.name);
            used.add(term);
          } else {
            missing.push(ingredient.name);
          }
        }
        return { recipe, matched, missing, usedIngredients: [...used] };
      })
      .filter((result) => result.matched.length > 0)
      .sort(
        (a, b) =>
          b.usedIngredients.length - a.usedIngredients.length ||
          a.missing.length - b.missing.length ||
          b.recipe.favouriteCount - a.recipe.favouriteCount,
      )
      .map(({ recipe, ...result }) => ({
        ...result,
        recipe: toSummary(recipe, getAuthor),
        totalIngredients: recipe.ingredients.length,
      })),
  };
}

/**
 * Budget Meals (Feature C)
 * Proposed: GET /api/recipes/budget?budget&servings&maxTime  (budget in whole naira)
 * Each recipe's stored estimate (for its own servings) is scaled per serving to the requested
 * servings and rounded to ₦10. Recipes without an estimate are returned in `unavailable`, never
 * given a guessed figure.
 * @returns {Promise<{ budget, servings, currency: 'NGN', withinBudget: BudgetResult[],
 *   overBudget: BudgetResult[], unavailable: RecipeSummary[] }>}
 *   BudgetResult = { recipe, estimate: { total, perServing, servings, breakdown: [{ ingredientId, name, amount }],
 *   unpriced: string[], location, source, isSample, updatedAt }, difference }  (difference = budget - total)
 */
export async function getBudgetMeals({ budget, servings, maxTime } = {}) {
  const fields = {};
  if (!Number.isFinite(budget) || budget <= 0) fields.budget = 'Enter a budget above ₦0.';
  else if (budget > MAX_BUDGET) fields.budget = 'Enter a budget of ₦1,000,000 or less.';
  if (!Number.isInteger(servings) || servings < 1 || servings > MAX_SERVINGS) {
    fields.servings = `Choose between 1 and ${MAX_SERVINGS} servings.`;
  }
  if (Object.keys(fields).length) {
    throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
  }

  await simulateRequest();
  const getAuthor = authorLookup();
  const withinBudget = [];
  const overBudget = [];
  const unavailable = [];

  for (const recipe of publishedRecipes({ maxTime }).sort(SORTS.popular)) {
    const estimate = recipe.costEstimate;
    if (!estimate) {
      unavailable.push(toSummary(recipe, getAuthor));
      continue;
    }
    const factor = servings / recipe.servings;
    const total = roundTo10(estimate.total * factor);
    const pricedIds = new Set(estimate.lines.map((line) => line.ingredientId));
    const result = {
      recipe: toSummary(recipe, getAuthor),
      estimate: {
        currency: estimate.currency,
        total,
        perServing: roundTo10(estimate.total / recipe.servings),
        servings,
        breakdown: estimate.lines.map((line) => ({
          ingredientId: line.ingredientId,
          name: recipe.ingredients.find((ingredient) => ingredient.id === line.ingredientId)?.name ?? 'Ingredient',
          amount: roundTo10(line.amount * factor),
        })),
        unpriced: recipe.ingredients.filter((ingredient) => !pricedIds.has(ingredient.id)).map((ingredient) => ingredient.name),
        location: estimate.location,
        source: estimate.source,
        isSample: estimate.isSample,
        updatedAt: estimate.updatedAt,
      },
      difference: budget - total,
    };
    (total <= budget ? withinBudget : overBudget).push(result);
  }

  withinBudget.sort((a, b) => a.estimate.total - b.estimate.total);
  overBudget.sort((a, b) => a.estimate.total - b.estimate.total);
  return { budget, servings, currency: 'NGN', withinBudget, overBudget, unavailable };
}

/**
 * Values available for filters, derived from published recipes.
 * Proposed: GET /api/recipes/facets -> { cuisines: string[] }
 */
export async function getRecipeFacets() {
  await simulateRequest({ latency: [100, 250] });
  const published = getRecipeRecords().filter((recipe) => recipe.status === 'published');
  return { cuisines: [...new Set(published.map((recipe) => recipe.cuisine))].sort() };
}

/**
 * Full recipe for the detail page and Cooking Mode.
 * Proposed: GET /api/recipes/:slug. Drafts are returned only to their author; anyone
 * else gets 404 (not 403) so a draft's existence is not revealed.
 * @returns {Promise<Recipe>} the full record minus favouriteCount, plus `author`
 */
export async function getRecipeBySlug(slug, { viewerId = null } = {}) {
  await simulateRequest();
  const recipe = getRecipeRecords().find((record) => record.slug === slug);
  if (!recipe || (recipe.status !== 'published' && recipe.authorId !== viewerId)) {
    throw new ApiError('We could not find that recipe. It may have been removed or the link may be wrong.', {
      status: 404,
      code: 'NOT_FOUND',
    });
  }
  return toRecipeDetail(recipe);
}

/** RecipeSummary[] for any list of stored records (used by favourites, collections, Me). */
export function toRecipeSummaries(records) {
  const getAuthor = authorLookup();
  return records.map((record) => toSummary(record, getAuthor));
}

/** Full Recipe shape returned to the UI: the record minus internal fields, plus `author`. */
export function toRecipeDetail(record) {
  const { favouriteCount: _favouriteCount, ...publicRecipe } = record;
  return { ...publicRecipe, author: authorLookup()(record.authorId) };
}
