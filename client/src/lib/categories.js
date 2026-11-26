// Recipe categories. Phase 2 may serve these from the API; keep `slug` stable because
// recipes store it (recipe.category) and Explore reads it from ?category=.
// "vegetarian" also matches recipes whose dietary tags include it (see recipeService).
export const CATEGORIES = [
  { slug: 'soups-stews', label: 'Soups & Stews' },
  { slug: 'rice-dishes', label: 'Rice Dishes' },
  { slug: 'swallow', label: 'Swallow' },
  { slug: 'street-food', label: 'Street Food' },
  { slug: 'breakfast', label: 'Breakfast' },
  { slug: 'small-chops', label: 'Snacks & Small Chops' },
  { slug: 'beans-legumes', label: 'Beans & Legumes' },
  { slug: 'yam-tubers', label: 'Yam & Tubers' },
  { slug: 'grills-suya', label: 'Grills & Suya' },
  { slug: 'pepper-soup', label: 'Pepper Soup' },
  { slug: 'vegetarian', label: 'Vegetarian' },
  { slug: 'drinks', label: 'Drinks' },
];

export function getCategoryLabel(slug) {
  return CATEGORIES.find((category) => category.slug === slug)?.label ?? slug;
}
