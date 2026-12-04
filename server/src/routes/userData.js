import { Router } from 'express';
import { Favourite } from '../models/Favourite.js';
import { HistoryEntry } from '../models/HistoryEntry.js';
import { Collection } from '../models/Collection.js';
import { Recipe } from '../models/Recipe.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { recipeSummary } from '../lib/recipePresentation.js';

export const userDataRouter = Router();
userDataRouter.use(requireAuth);

const userId = (req) => req.session.userId;
const notFound = () => new ApiError('We could not find that item.', { status: 404, code: 'NOT_FOUND' });
const conflict = () => new ApiError('You already have a collection with that name.', { status: 409, code: 'CONFLICT', fields: { name: 'You already have a collection with that name.' } });
async function ensureFavourite(uid, recipeId) {
  if (await Favourite.exists({ userId: uid, recipeId })) return { added: false };
  try {
    await Favourite.create({ userId: uid, recipeId, savedAt: new Date() });
    await Recipe.updateOne({ _id: recipeId }, { $inc: { favouriteCount: 1 } });
    return { added: true };
  } catch (error) {
    if (error.code === 11000) return { added: false };
    throw error;
  }
}
const cleanCollectionInput = (input, current = {}) => {
  const name = 'name' in input ? String(input.name ?? '').trim() : current.name ?? '';
  const description = 'description' in input ? String(input.description ?? '').trim() : current.description ?? '';
  const fields = {};
  if (!name) fields.name = 'Give the collection a name.';
  else if (name.length > 60) fields.name = 'Keep the name under 60 characters.';
  if (description.length > 200) fields.description = 'Keep the description under 200 characters.';
  if (Object.keys(fields).length) throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields });
  return { name, nameLower: name.toLowerCase(), description };
};

async function collectionShape(collection, includeRecipes = false) {
  const recipes = await Recipe.find({ _id: { $in: [...collection.recipeIds].reverse() }, status: 'published' }).populate('authorId', 'fullName username avatarUrl').lean();
  const ordered = [...collection.recipeIds].reverse().map((id) => recipes.find((recipe) => recipe._id === id)).filter(Boolean);
  const summaries = await Promise.all(ordered.map(recipeSummary));
  return {
    id: String(collection._id), name: collection.name, description: collection.description,
    recipeCount: summaries.length, coverRecipes: summaries.slice(0, 3),
    createdAt: collection.createdAt, updatedAt: collection.updatedAt,
    ...(includeRecipes ? { recipes: summaries } : {}),
  };
}

// Favourites
userDataRouter.get('/favourites/ids', async (req, res) => {
  const rows = await Favourite.find({ userId: userId(req) }).select('recipeId').lean();
  res.json(rows.map((row) => row.recipeId));
});

userDataRouter.get('/favourites', async (req, res) => {
  const rows = await Favourite.find({ userId: userId(req) }).sort({ savedAt: -1 }).populate({
    path: 'recipeId', match: { status: 'published' }, populate: { path: 'authorId', select: 'fullName username avatarUrl' },
  }).lean();
  const query = String(req.query.q ?? '').trim().toLowerCase();
  const items = [];
  for (const row of rows) {
    if (!row.recipeId) continue;
    const recipe = await recipeSummary(row.recipeId);
    if (query && !`${recipe.title} ${recipe.description}`.toLowerCase().includes(query)) continue;
    items.push({ recipe, savedAt: row.savedAt });
  }
  const sort = req.query.sort;
  if (sort === 'title') items.sort((a, b) => a.recipe.title.localeCompare(b.recipe.title));
  if (sort === 'quickest') items.sort((a, b) => a.recipe.totalTime - b.recipe.totalTime);
  res.json(items);
});

userDataRouter.post('/favourites', async (req, res) => {
  const recipe = await Recipe.findOne({ _id: req.body?.recipeId, status: 'published' });
  if (!recipe) throw notFound();
  const saved = await ensureFavourite(userId(req), String(recipe.id));
  const row = await Favourite.findOne({ userId: userId(req), recipeId: String(recipe.id) });
  res.status(saved.added ? 201 : 200).json({ recipeId: row.recipeId, savedAt: row.savedAt });
});

userDataRouter.delete('/favourites/:recipeId', async (req, res) => {
  const row = await Favourite.findOneAndDelete({ userId: userId(req), recipeId: req.params.recipeId });
  if (row) await Recipe.updateOne({ _id: req.params.recipeId, favouriteCount: { $gt: 0 } }, { $inc: { favouriteCount: -1 } });
  res.status(204).end();
});

// History: repeat views/searches move to the top; each list has a per-user cap.
async function trimHistory(uid, type, limit) {
  const stale = await HistoryEntry.find({ userId: uid, type }).sort({ at: -1 }).skip(limit).select('_id').lean();
  if (stale.length) await HistoryEntry.deleteMany({ _id: { $in: stale.map((row) => row._id) }, userId: uid });
}
userDataRouter.post('/history/views', async (req, res) => {
  const recipeId = String(req.body?.recipeId ?? '');
  if (!await Recipe.exists({ _id: recipeId, status: 'published' })) throw notFound();
  const uid = userId(req);
  await HistoryEntry.deleteMany({ userId: uid, type: 'view', recipeId });
  await HistoryEntry.create({ userId: uid, type: 'view', recipeId, at: new Date() });
  await trimHistory(uid, 'view', 50);
  res.status(204).end();
});
userDataRouter.post('/history/searches', async (req, res) => {
  const query = String(req.body?.query ?? '').trim().slice(0, 100);
  if (!query) return res.status(204).end();
  const uid = userId(req);
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await HistoryEntry.deleteMany({ userId: uid, type: 'search', query: { $regex: `^${escaped}$`, $options: 'i' } });
  await HistoryEntry.create({ userId: uid, type: 'search', query, at: new Date() });
  await trimHistory(uid, 'search', 30);
  res.status(204).end();
});
userDataRouter.get('/history', async (req, res) => {
  const uid = userId(req);
  const [views, searches] = await Promise.all([
    HistoryEntry.find({ userId: uid, type: 'view' }).sort({ at: -1 }).populate({ path: 'recipeId', match: { status: 'published' }, populate: { path: 'authorId', select: 'fullName username avatarUrl' } }).lean(),
    HistoryEntry.find({ userId: uid, type: 'search' }).sort({ at: -1 }).lean(),
  ]);
  const validViews = [];
  for (const row of views) if (row.recipeId) validViews.push({ id: row._id, at: row.at, recipe: await recipeSummary(row.recipeId) });
  res.json({ views: validViews, searches: searches.map((row) => ({ id: row._id, at: row.at, query: row.query })) });
});
userDataRouter.delete('/history/:id', async (req, res) => {
  await HistoryEntry.deleteOne({ _id: req.params.id, userId: userId(req) });
  res.status(204).end();
});
userDataRouter.delete('/history', async (req, res) => {
  if (!['view', 'search'].includes(req.query.type)) throw new ApiError('Choose history type view or search.', { status: 400, code: 'VALIDATION_ERROR' });
  await HistoryEntry.deleteMany({ userId: userId(req), type: req.query.type });
  res.status(204).end();
});

// Collections
userDataRouter.get('/collections', async (req, res) => {
  const filter = { userId: userId(req) };
  if (req.query.containsRecipe) {
    const rows = await Collection.find({ ...filter, recipeIds: req.query.containsRecipe }).select('_id').lean();
    return res.json(rows.map((row) => row._id));
  }
  const rows = await Collection.find(filter).sort({ updatedAt: -1 });
  res.json(await Promise.all(rows.map((row) => collectionShape(row))));
});
userDataRouter.post('/collections', async (req, res) => {
  const values = cleanCollectionInput(req.body ?? {});
  if (await Collection.exists({ userId: userId(req), nameLower: values.nameLower })) throw conflict();
  const collection = await Collection.create({ userId: userId(req), ...values, recipeIds: [] });
  res.status(201).json(await collectionShape(collection));
});
userDataRouter.get('/collections/:id', async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: userId(req) });
  if (!collection) throw notFound();
  res.json(await collectionShape(collection, true));
});
userDataRouter.patch('/collections/:id', async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: userId(req) });
  if (!collection) throw notFound();
  const values = cleanCollectionInput(req.body ?? {}, collection);
  if (await Collection.exists({ userId: userId(req), nameLower: values.nameLower, _id: { $ne: collection.id } })) throw conflict();
  Object.assign(collection, values);
  await collection.save();
  res.json(await collectionShape(collection));
});
userDataRouter.delete('/collections/:id', async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: userId(req) });
  if (!collection) throw notFound();
  if (req.query.alsoRemoveFavourites === 'true' && collection.recipeIds.length) {
    const rows = await Favourite.find({ userId: userId(req), recipeId: { $in: collection.recipeIds } }).select('recipeId').lean();
    await Favourite.deleteMany({ userId: userId(req), recipeId: { $in: collection.recipeIds } });
    await Recipe.updateMany({ _id: { $in: rows.map((row) => row.recipeId) }, favouriteCount: { $gt: 0 } }, { $inc: { favouriteCount: -1 } });
  }
  await collection.deleteOne();
  res.status(204).end();
});
userDataRouter.put('/collections/:id/recipes/:recipeId', async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: userId(req) });
  if (!collection) throw notFound();
  const recipe = await Recipe.findOne({ _id: req.params.recipeId, status: 'published' });
  if (!recipe) throw notFound();
  const alreadyThere = collection.recipeIds.includes(recipe.id);
  if (!alreadyThere) collection.recipeIds.push(recipe.id);
  await collection.save();
  await ensureFavourite(userId(req), recipe.id);
  res.json({ added: !alreadyThere });
});
userDataRouter.delete('/collections/:id/recipes/:recipeId', async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: userId(req) });
  if (!collection) throw notFound();
  collection.recipeIds = collection.recipeIds.filter((id) => id !== req.params.recipeId);
  await collection.save();
  res.status(204).end();
});
