import { randomUUID } from 'node:crypto';
import { ApiError } from '../middleware/errors.js';

const UNITS = new Set(['cup', 'tbsp', 'tsp', 'g', 'kg', 'ml', 'l', 'piece', 'clove', 'leaf', 'cube', 'bunch', 'handful', 'pinch', 'to-taste']);
const CATEGORIES = new Set(['soups-stews', 'rice-dishes', 'swallow', 'street-food', 'breakfast', 'small-chops', 'beans-legumes', 'yam-tubers', 'grills-suya', 'pepper-soup', 'vegetarian', 'drinks']);
const DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const DIETARY = new Set(['vegetarian', 'vegan', 'gluten-free']);
const ALLERGENS = new Set(['dairy', 'eggs', 'fish', 'shellfish', 'peanuts', 'gluten']);
const blank = (value) => value == null || String(value).trim() === '';
const fail = (fields) => { throw new ApiError('Check the highlighted fields.', { status: 400, code: 'VALIDATION_ERROR', fields }); };

export function validateRecipe(input = {}, status) {
  if (!['draft', 'published'].includes(status)) throw new ApiError('Unknown recipe status.', { status: 400, code: 'VALIDATION_ERROR' });
  const fields = {};
  const publish = status === 'published';
  for (const key of ['ingredients', 'steps', 'substitutions', 'dietary', 'allergens', 'tips']) {
    if (input[key] != null && !Array.isArray(input[key])) fields[key] = 'Use a list of values.';
  }
  for (const key of ['ingredients', 'steps', 'substitutions']) {
    if (Array.isArray(input[key]) && input[key].some((row) => !row || typeof row !== 'object' || Array.isArray(row))) fields[key] = 'Each item must be an object.';
  }
  if (Object.keys(fields).length) fail(fields);
  const title = String(input.title ?? '').trim();
  if (title.length < 3 || title.length > 100) fields.title = 'Use 3 to 100 characters for the title.';
  const description = String(input.description ?? '').trim();
  if (publish && !description) fields.description = 'Add a short description so people know what they are cooking.';
  else if (description && (description.length < 10 || description.length > 500)) fields.description = 'Use 10 to 500 characters.';
  if (publish && !CATEGORIES.has(input.category)) fields.category = 'Choose a category.';
  if (publish && blank(input.cuisine)) fields.cuisine = 'Add a cuisine, for example Nigerian.';
  if (String(input.cuisine ?? '').trim().length > 40) fields.cuisine = 'Keep the cuisine under 40 characters.';
  if (publish && !DIFFICULTIES.has(input.difficulty)) fields.difficulty = 'Choose a difficulty.';

  for (const key of ['prepTime', 'cookTime']) {
    const value = input[key];
    if (blank(value)) { if (publish) fields[key] = 'Enter the minutes (0 if there are none).'; }
    else if (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 1440) fields[key] = 'Use whole minutes from 0 to 1440.';
  }
  if (publish && !fields.prepTime && !fields.cookTime && Number(input.prepTime) + Number(input.cookTime) <= 0) fields.cookTime = 'Total time must be more than 0 minutes.';
  if (blank(input.servings)) { if (publish) fields.servings = 'How many people does it serve?'; }
  else if (!Number.isInteger(Number(input.servings)) || Number(input.servings) < 1 || Number(input.servings) > 24) fields.servings = 'Servings must be a whole number from 1 to 24.';

  const ingredients = (input.ingredients ?? []).filter((row) => row && (!blank(row.name) || !blank(row.quantity) || !blank(row.note)));
  if (publish && !ingredients.length) fields.ingredients = 'Add at least one ingredient.';
  if (publish) ingredients.forEach((row, index) => {
    if (blank(row.name)) fields[`ingredients.${index}.name`] = `Name ingredient ${index + 1}.`;
    if (!UNITS.has(row.unit)) fields[`ingredients.${index}.unit`] = `Choose a unit for ingredient ${index + 1}.`;
    else if (row.unit !== 'to-taste' && (blank(row.quantity) || !(Number(row.quantity) > 0) || Number(row.quantity) > 100000)) fields[`ingredients.${index}.quantity`] = `Enter an amount above 0 for ingredient ${index + 1}, or choose "to taste".`;
  });
  const steps = (input.steps ?? []).filter((row) => row && (!blank(row.text) || !blank(row.timerMinutes)));
  if (publish && !steps.length) fields.steps = 'Add at least one step.';
  steps.forEach((row, index) => {
    if (publish && blank(row.text)) fields[`steps.${index}.text`] = `Describe step ${index + 1}.`;
    if (!blank(row.timerMinutes) && (!Number.isInteger(Number(row.timerMinutes)) || Number(row.timerMinutes) < 1 || Number(row.timerMinutes) > 600)) fields[`steps.${index}.timerMinutes`] = `Step ${index + 1} timer: whole minutes from 1 to 600, or leave it empty.`;
  });
  const ingredientIds = new Set(ingredients.map((row) => row.id));
  (input.substitutions ?? []).forEach((row, index) => {
    if (!row) return;
    if (!publish || (blank(row.alternative) && blank(row.note) && blank(row.ingredientId))) return;
    if (!ingredientIds.has(row.ingredientId)) fields[`substitutions.${index}.ingredientId`] = `Swap ${index + 1}: choose which ingredient it replaces.`;
    if (blank(row.alternative)) fields[`substitutions.${index}.alternative`] = `Swap ${index + 1}: name the alternative.`;
  });
  for (const [key, allowed] of [['dietary', DIETARY], ['allergens', ALLERGENS]]) {
    if ((input[key] ?? []).some((tag) => !allowed.has(tag))) fields[key] = `Choose valid ${key} tags.`;
  }
  if (Object.keys(fields).length) fail(fields);
}

const normalize = (text = '') => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (text) => normalize(text).split(' ').filter(Boolean).map((word) => word.length > 4 && word.endsWith('oes') ? word.slice(0, -2) : word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word).join(' ');
const SYNONYMS = [
  ['tatashe', 'red bell pepper', 'red pepper'], ['ata rodo', 'scotch bonnet', 'habanero'], ['iru', 'locust bean', 'dawadawa'],
  ['ugwu', 'fluted pumpkin', 'pumpkin leaf'], ['groundnut', 'peanut'], ['garri', 'gari'], ['chilli', 'chili'],
  ['spinach', 'efo', 'efo shoko', 'tete'], ['egusi', 'melon seed'], ['stock cube', 'seasoning cube', 'bouillon cube'],
  ['honey bean', 'oloyin', 'ewa oloyin'], ['plantain', 'dodo'], ['scent leaf', 'nchanwu', 'efinrin'],
].map((group) => group.map(stem));
export function ingredientMatches(userTerm, ingredientName) {
  const term = stem(userTerm);
  const group = SYNONYMS.find((items) => items.includes(term)) ?? [term];
  const name = ` ${stem(ingredientName)} `;
  return group.some((variant) => name.includes(` ${variant} `));
}

export function makeRecipe(input, { existing = null, authorId, status }) {
  const ingredientMap = new Map();
  const keepId = (id) => id && !String(id).startsWith('tmp-') ? String(id) : randomUUID();
  const ingredients = (input.ingredients ?? []).filter((row) => !blank(row.name) || !blank(row.quantity) || !blank(row.note)).map((row) => {
    const id = keepId(row.id);
    ingredientMap.set(row.id, id);
    return { id, name: String(row.name ?? '').trim(), quantity: row.unit === 'to-taste' ? null : blank(row.quantity) ? null : Number(row.quantity), unit: row.unit, note: blank(row.note) ? null : String(row.note).trim() };
  });
  const substitutions = (input.substitutions ?? []).filter((row) => !blank(row.alternative) && ingredientMap.has(row.ingredientId)).map((row) => ({ id: keepId(row.id), ingredientId: ingredientMap.get(row.ingredientId), alternative: String(row.alternative).trim(), note: blank(row.note) ? null : String(row.note).trim() }));
  const steps = (input.steps ?? []).filter((row) => !blank(row.text) || !blank(row.timerMinutes)).map((row, index) => ({ id: keepId(row.id), order: index + 1, text: String(row.text ?? '').trim(), timerMinutes: blank(row.timerMinutes) ? null : Number(row.timerMinutes), image: null }));
  const title = String(input.title).trim();
  const slugBase = normalize(title).replace(/\s+/g, '-').slice(0, 60) || 'recipe';
  const prepTime = Number(input.prepTime) || 0;
  const cookTime = Number(input.cookTime) || 0;
  const storedEstimate = existing?.costEstimate?.toObject ? existing.costEstimate.toObject() : existing?.costEstimate;
  const costEstimate = storedEstimate ? {
    ...storedEstimate,
    lines: storedEstimate.lines.filter((line) => ingredients.some((ingredient) => ingredient.id === line.ingredientId)),
  } : null;
  let image = null;
  if (input.image?.url) {
    if (typeof input.image.url !== 'string' || !/^https:\/\/res\.cloudinary\.com\/[\w-]+\//.test(input.image.url)) throw new ApiError('Upload the recipe photo before saving.', { status: 400, code: 'VALIDATION_ERROR', fields: { image: 'Use a photo uploaded to Cloudinary.' } });
    image = { url: input.image.url, alt: String(input.image.alt ?? title).trim() || title };
  }
  return {
    slug: existing?.slug ?? `${slugBase}-${randomUUID().slice(0, 6)}`,
    title,
    description: String(input.description ?? '').trim(),
    image,
    cuisine: String(input.cuisine ?? '').trim() || 'Nigerian',
    category: input.category || null,
    difficulty: input.difficulty || null,
    prepTime,
    cookTime,
    totalTime: prepTime + cookTime,
    servings: Number(input.servings) || 1,
    ingredients,
    substitutions,
    steps,
    tips: (input.tips ?? []).map((tip) => String(tip).trim()).filter(Boolean),
    notes: blank(input.notes) ? null : String(input.notes).trim(),
    dietary: input.dietary ?? [],
    allergens: input.allergens ?? [],
    costEstimate,
    status,
    authorId,
    favouriteCount: existing?.favouriteCount ?? 0,
  };
}

export { normalize };
