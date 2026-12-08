import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { Recipe } from '../models/Recipe.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { ingredientMatches, makeRecipe, normalize, validateRecipe } from '../lib/recipes.js';
import { Favourite } from '../models/Favourite.js';
import { HistoryEntry } from '../models/HistoryEntry.js';
import { Collection } from '../models/Collection.js';

export const recipesRouter = Router();
const CATEGORY_LABELS = {
  'soups-stews': 'Soups & Stews', 'rice-dishes': 'Rice Dishes', swallow: 'Swallow', 'street-food': 'Street Food',
  breakfast: 'Breakfast', 'small-chops': 'Snacks & Small Chops', 'beans-legumes': 'Beans & Legumes',
  'yam-tubers': 'Yam & Tubers', 'grills-suya': 'Grills & Suya', 'pepper-soup': 'Pepper Soup', drinks: 'Drinks',
};
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const recipeObject = (recipe) => recipe.toJSON(); // the schema's toJSON transform adds `id` and strips internals
async function summary(recipe) {
  const row = recipeObject(recipe);
  const author = recipe.authorId && typeof recipe.authorId === 'object' ? recipe.authorId : await User.findById(recipe.authorId).select('fullName username avatarUrl').lean();
  return {
    id: row.id, slug: row.slug, title: row.title, description: row.description, image: row.image ?? null,
    cuisine: row.cuisine, category: row.category, difficulty: row.difficulty, totalTime: row.totalTime,
    servings: row.servings, dietary: row.dietary, status: row.status,
    author: author ? { id: String(author._id ?? author.id), fullName: author.fullName, username: author.username, avatarUrl: author.avatarUrl } : { id: null, fullName: 'Former member', username: null, avatarUrl: null },
    createdAt: row.createdAt,
  };
}
async function detail(recipe) {
  const row = recipeObject(recipe);
  const summaryRow = await summary(recipe);
  return { ...row, author: summaryRow.author };
}
function sortRows(rows, sort = 'popular') {
  return rows.sort((a, b) => sort === 'newest' ? b.createdAt - a.createdAt : sort === 'oldest' ? a.createdAt - b.createdAt : b.favouriteCount - a.favouriteCount);
}
function baseFilter({ q = '', category, cuisine, difficulty, maxTime } = {}) {
  const clauses = [{ status: 'published' }];
  if (category) clauses.push({ $or: [{ category }, { dietary: category }] });
  if (cuisine) clauses.push({ cuisine });
  if (difficulty) clauses.push({ difficulty });
  if (Number(maxTime) > 0) clauses.push({ totalTime: { $lte: Number(maxTime) } });
  const tokens = normalize(q).split(' ').filter(Boolean);
  for (const token of tokens) {
    const pattern = new RegExp(escapeRegex(token), 'i');
    const labelCategories = Object.entries(CATEGORY_LABELS).filter(([, label]) => normalize(label).includes(token)).map(([slug]) => slug);
    clauses.push({ $or: [
      { title: pattern }, { description: pattern }, { cuisine: pattern }, { 'ingredients.name': pattern },
      { category: pattern }, { category: new RegExp(escapeRegex(CATEGORY_LABELS[token] ?? token), 'i') },
      ...(labelCategories.length ? [{ category: { $in: labelCategories } }] : []),
    ] });
  }
  return { $and: clauses };
}
async function matchingRows(params = {}) {
  const rows = await Recipe.find(baseFilter(params)).select('+favouriteCount').populate('authorId', 'fullName username avatarUrl').lean({ virtuals: true });
  const terms = Array.isArray(params.ingredients) ? params.ingredients : String(params.ingredients ?? '').split(',');
  const cleanTerms = terms.map((term) => String(term).trim()).filter(Boolean);
  return rows.filter((recipe) => cleanTerms.every((term) => recipe.ingredients.some((ingredient) => ingredientMatches(term, ingredient.name))));
}

recipesRouter.get('/featured', async (req, res) => {
  const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 8));
  const rows = await Recipe.find({ status: 'published' }).select('+favouriteCount').sort({ favouriteCount: -1 }).limit(limit).populate('authorId', 'fullName username avatarUrl').lean();
  res.json(await Promise.all(rows.map(summaryFromLean)));
});

recipesRouter.get('/facets', async (_req, res) => {
  const cuisines = await Recipe.distinct('cuisine', { status: 'published' });
  res.json({ cuisines: cuisines.sort((a, b) => a.localeCompare(b)) });
});

recipesRouter.get('/budget', async (req, res) => {
  const budget = Number(req.query.budget);
  const servings = Number(req.query.servings);
  const fields = {};
  if (!Number.isFinite(budget) || budget <= 0) fields.budget = 'Enter a budget above ₦0.';
  else if (budget > 1_000_000) fields.budget = 'Enter a budget of ₦1,000,000 or less.';
  if (!Number.isInteger(servings) || servings < 1 || servings > 24) fields.servings = 'Choose between 1 and 24 servings.';
  if (Object.keys(fields).length) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
  const rows = sortRows(await matchingRows({ maxTime: req.query.maxTime }));
  const withinBudget = [], overBudget = [], unavailable = [];
  for (const recipe of rows) {
    if (!recipe.costEstimate) { unavailable.push(await summaryFromLean(recipe)); continue; }
    const factor = servings / recipe.servings;
    const round10 = (amount) => Math.round(amount / 10) * 10;
    const total = round10(recipe.costEstimate.total * factor);
    const priced = new Set(recipe.costEstimate.lines.map((line) => line.ingredientId));
    const result = {
      recipe: await summaryFromLean(recipe),
      estimate: {
        currency: recipe.costEstimate.currency, total, perServing: round10(recipe.costEstimate.total / recipe.servings), servings,
        breakdown: recipe.costEstimate.lines.map((line) => ({ ingredientId: line.ingredientId, name: recipe.ingredients.find((item) => item.id === line.ingredientId)?.name ?? 'Ingredient', amount: round10(line.amount * factor) })),
        unpriced: recipe.ingredients.filter((item) => !priced.has(item.id)).map((item) => item.name),
        location: recipe.costEstimate.location, source: recipe.costEstimate.source, isSample: recipe.costEstimate.isSample, updatedAt: recipe.costEstimate.updatedAt,
      },
      difference: budget - total,
    };
    (total <= budget ? withinBudget : overBudget).push(result);
  }
  const byCost = (a, b) => a.estimate.total - b.estimate.total;
  res.json({ budget, servings, currency: 'NGN', withinBudget: withinBudget.sort(byCost), overBudget: overBudget.sort(byCost), unavailable });
});

recipesRouter.post('/by-ingredients', async (req, res) => {
  const terms = (Array.isArray(req.body?.ingredients) ? req.body.ingredients : []).map((term) => String(term).trim()).filter(Boolean);
  if (!terms.length) throw new ApiError('Add at least one ingredient.', { status: 400, code: 'VALIDATION_ERROR', fields: { ingredients: 'Add at least one ingredient.' } });
  const rows = await matchingRows({ maxTime: req.body?.maxTime });
  const items = rows.map((recipe) => {
    const matched = [], missing = [], used = new Set();
    for (const ingredient of recipe.ingredients) {
      const term = terms.find((candidate) => ingredientMatches(candidate, ingredient.name));
      if (term) { matched.push(ingredient.name); used.add(term); } else missing.push(ingredient.name);
    }
    return { recipe, matched, missing, usedIngredients: [...used] };
  }).filter((item) => item.matched.length).sort((a, b) => b.usedIngredients.length - a.usedIngredients.length || a.missing.length - b.missing.length || b.recipe.favouriteCount - a.recipe.favouriteCount);
  res.json({ items: await Promise.all(items.map(async ({ recipe, ...row }) => ({ ...row, recipe: await summaryFromLean(recipe), totalIngredients: recipe.ingredients.length }))) });
});

recipesRouter.get('/', async (req, res) => {
  const terms = String(req.query.ingredients ?? '').split(',').map((term) => term.trim()).filter(Boolean);
  const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  if (!terms.length) {
    const filter = baseFilter(req.query);
    const total = await Recipe.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(totalPages, Math.max(1, Number.parseInt(req.query.page, 10) || 1));
    const sort = req.query.sort === 'newest' ? { createdAt: -1 } : req.query.sort === 'oldest' ? { createdAt: 1 } : { favouriteCount: -1 };
    const items = await Recipe.find(filter).select('+favouriteCount').sort(sort).skip((page - 1) * limit).limit(limit).populate('authorId', 'fullName username avatarUrl').lean();
    return res.json({ items: await Promise.all(items.map(summaryFromLean)), total, page, limit, totalPages });
  }
  const rows = sortRows(await matchingRows({ ...req.query, ingredients: terms }), req.query.sort);
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(req.query.page, 10) || 1));
  const items = rows.slice((page - 1) * limit, page * limit);
  res.json({ items: await Promise.all(items.map(summaryFromLean)), total, page, limit, totalPages });
});

recipesRouter.post('/', requireAuth, async (req, res) => {
  const { status, ...input } = req.body ?? {};
  if (!Array.isArray(input.ingredients) || !Array.isArray(input.steps) || !Array.isArray(input.substitutions)) throw new ApiError('Recipe ingredients, steps and substitutions must be lists.', { status: 400, code: 'VALIDATION_ERROR' });
  validateRecipe(input, status);
  const recipe = await Recipe.create({ _id: `rcp_${randomUUID()}`, ...makeRecipe(input, { authorId: req.session.userId, status }) });
  res.status(201).json(await detail(recipe));
});

recipesRouter.get('/me/recipes', requireAuth, async (req, res) => {
  const filter = { authorId: req.session.userId };
  if (req.query.status) {
    if (!['draft', 'published'].includes(req.query.status)) throw new ApiError('Unknown recipe status.', { status: 400, code: 'VALIDATION_ERROR' });
    filter.status = req.query.status;
  }
  const recipes = await Recipe.find(filter).sort({ updatedAt: -1 }).populate('authorId', 'fullName username avatarUrl');
  res.json(await Promise.all(recipes.map(summary)));
});

recipesRouter.get('/me/recipes/:slug', requireAuth, async (req, res) => {
  const recipe = await Recipe.findOne({ slug: req.params.slug });
  if (!recipe) throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
  if (recipe.status !== 'published' && recipe.authorId !== req.session.userId) throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
  if (recipe.authorId !== req.session.userId) throw new ApiError('You can only edit your own recipes.', { status: 403, code: 'FORBIDDEN' });
  res.json(await detail(recipe));
});

recipesRouter.get('/:slug', async (req, res) => {
  const recipe = await Recipe.findOne({ slug: req.params.slug }).populate('authorId', 'fullName username avatarUrl');
  if (!recipe || (recipe.status !== 'published' && recipe.authorId?._id !== req.session.userId)) throw new ApiError('We could not find that recipe. It may have been removed or the link may be wrong.', { status: 404, code: 'NOT_FOUND' });
  res.json(await detail(recipe));
});

recipesRouter.put('/:id', requireAuth, async (req, res) => {
  const { status, ...input } = req.body ?? {};
  if (!Array.isArray(input.ingredients) || !Array.isArray(input.steps) || !Array.isArray(input.substitutions)) throw new ApiError('Recipe ingredients, steps and substitutions must be lists.', { status: 400, code: 'VALIDATION_ERROR' });
  validateRecipe(input, status);
  const recipe = await Recipe.findById(req.params.id).select('+favouriteCount');
  if (!recipe) throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
  if (recipe.authorId !== req.session.userId) {
    if (recipe.status !== 'published') throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
    throw new ApiError('You can only edit your own recipes.', { status: 403, code: 'FORBIDDEN' });
  }
  Object.assign(recipe, makeRecipe(input, { existing: recipe, authorId: req.session.userId, status }));
  await recipe.save();
  res.json(await detail(recipe));
});

recipesRouter.delete('/:id', requireAuth, async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
  if (recipe.authorId !== req.session.userId) {
    if (recipe.status !== 'published') throw new ApiError('We could not find that recipe.', { status: 404, code: 'NOT_FOUND' });
    throw new ApiError('You can only delete your own recipes.', { status: 403, code: 'FORBIDDEN' });
  }
  await Promise.all([
    Favourite.deleteMany({ recipeId: recipe.id }),
    HistoryEntry.deleteMany({ recipeId: recipe.id }),
    Collection.updateMany({ recipeIds: recipe.id }, { $pull: { recipeIds: recipe.id } }),
    recipe.deleteOne(),
  ]);
  res.status(204).end();
});

async function summaryFromLean(recipe) {
  const user = recipe.authorId && typeof recipe.authorId === 'object' ? recipe.authorId : await User.findById(recipe.authorId).select('fullName username avatarUrl').lean();
  return {
    id: String(recipe._id), slug: recipe.slug, title: recipe.title, description: recipe.description,
    image: recipe.image ?? null, cuisine: recipe.cuisine, category: recipe.category, difficulty: recipe.difficulty,
    totalTime: recipe.totalTime, servings: recipe.servings, dietary: recipe.dietary, status: recipe.status,
    author: user ? { id: String(user._id), fullName: user.fullName, username: user.username, avatarUrl: user.avatarUrl } : { id: null, fullName: 'Former member', username: null, avatarUrl: null },
    createdAt: recipe.createdAt,
  };
}
