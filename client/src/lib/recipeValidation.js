// Recipe form rules, shared by the Add/Edit form (instant feedback) and the mock service.
// Phase 2: enforce the same rules on the server.
// Drafts only need a title (plus valid numbers where given). Publishing needs a complete recipe.
// Error keys are flat: "title", "ingredients", "ingredients.2.quantity", "steps.0.text", ...
import { CATEGORIES } from './categories';
import { UNITS } from './units';

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const DIETARY_TAGS = ['vegetarian', 'vegan', 'gluten-free'];
export const ALLERGEN_TAGS = ['dairy', 'eggs', 'fish', 'shellfish', 'peanuts', 'gluten'];

const isBlank = (value) => value == null || String(value).trim() === '';
const isWhole = (value, min, max) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max;
};

export const isEmptyIngredient = (row) => isBlank(row.name) && isBlank(row.quantity) && isBlank(row.note);
export const isEmptyStep = (row) => isBlank(row.text) && isBlank(row.timerMinutes);
export const isEmptySubstitution = (row) => isBlank(row.alternative) && isBlank(row.note) && isBlank(row.ingredientId);

export function validateRecipe(input, { status }) {
  const errors = {};
  const publish = status === 'published';

  const title = (input.title ?? '').trim();
  if (!title) errors.title = 'Give your recipe a title.';
  else if (title.length < 3 || title.length > 100) errors.title = 'Use 3 to 100 characters for the title.';

  const description = (input.description ?? '').trim();
  if (publish && !description) errors.description = 'Add a short description so people know what they are cooking.';
  else if (description && (description.length < 10 || description.length > 500)) {
    errors.description = `Use 10 to 500 characters (currently ${description.length}).`;
  }

  if (publish && !CATEGORIES.some((category) => category.slug === input.category)) errors.category = 'Choose a category.';
  if (publish && isBlank(input.cuisine)) errors.cuisine = 'Add a cuisine, for example Nigerian.';
  if ((input.cuisine ?? '').trim().length > 40) errors.cuisine = 'Keep the cuisine under 40 characters.';
  if (publish && !DIFFICULTIES.includes(input.difficulty)) errors.difficulty = 'Choose a difficulty.';

  for (const key of ['prepTime', 'cookTime']) {
    const value = input[key];
    if (isBlank(value)) {
      if (publish) errors[key] = 'Enter the minutes (0 if there are none).';
    } else if (!isWhole(value, 0, 1440)) {
      errors[key] = 'Use whole minutes from 0 to 1440.';
    }
  }
  if (publish && !errors.prepTime && !errors.cookTime && Number(input.prepTime) + Number(input.cookTime) <= 0) {
    errors.cookTime = 'Total time must be more than 0 minutes.';
  }

  if (isBlank(input.servings)) {
    if (publish) errors.servings = 'How many people does it serve?';
  } else if (!isWhole(input.servings, 1, 24)) {
    errors.servings = 'Servings must be a whole number from 1 to 24.';
  }

  const ingredients = (input.ingredients ?? []).map((row, index) => [row, index]).filter(([row]) => !isEmptyIngredient(row));
  if (publish && !ingredients.length) errors.ingredients = 'Add at least one ingredient.';
  if (publish) {
    for (const [row, index] of ingredients) {
      if (isBlank(row.name)) errors[`ingredients.${index}.name`] = `Name ingredient ${index + 1}.`;
      if (!UNITS[row.unit]) errors[`ingredients.${index}.unit`] = `Choose a unit for ingredient ${index + 1}.`;
      else if (row.unit !== 'to-taste') {
        const quantity = Number(row.quantity);
        if (isBlank(row.quantity) || !(quantity > 0) || quantity > 100000) {
          errors[`ingredients.${index}.quantity`] = `Enter an amount above 0 for ingredient ${index + 1}, or choose "to taste".`;
        }
      }
    }
  }

  const steps = (input.steps ?? []).map((row, index) => [row, index]).filter(([row]) => !isEmptyStep(row));
  if (publish && !steps.length) errors.steps = 'Add at least one step.';
  for (const [row, index] of steps) {
    if (publish && isBlank(row.text)) errors[`steps.${index}.text`] = `Describe step ${index + 1}.`;
    if (!isBlank(row.timerMinutes) && !isWhole(row.timerMinutes, 1, 600)) {
      errors[`steps.${index}.timerMinutes`] = `Step ${index + 1} timer: whole minutes from 1 to 600, or leave it empty.`;
    }
  }

  const ingredientIds = new Set(ingredients.map(([row]) => row.id));
  (input.substitutions ?? []).forEach((row, index) => {
    if (isEmptySubstitution(row) || !publish) return;
    if (!ingredientIds.has(row.ingredientId)) errors[`substitutions.${index}.ingredientId`] = `Swap ${index + 1}: choose which ingredient it replaces.`;
    if (isBlank(row.alternative)) errors[`substitutions.${index}.alternative`] = `Swap ${index + 1}: name the alternative.`;
  });

  return errors;
}
