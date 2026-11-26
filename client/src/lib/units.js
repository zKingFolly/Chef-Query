// Ingredient unit codes stored on recipes (ingredient.unit). Phase 2: validate against this list.
// countable: rounds to whole numbers when scaled. metric: rounds as a measured weight/volume.
export const UNITS = {
  cup: { one: 'cup', many: 'cups' },
  tbsp: { one: 'tbsp', many: 'tbsp' },
  tsp: { one: 'tsp', many: 'tsp' },
  g: { one: 'g', many: 'g', metric: true },
  kg: { one: 'kg', many: 'kg', metric: true },
  ml: { one: 'ml', many: 'ml', metric: true },
  l: { one: 'litre', many: 'litres', metric: true },
  piece: { one: '', many: '', countable: true },
  clove: { one: 'clove', many: 'cloves', countable: true },
  leaf: { one: 'leaf', many: 'leaves', countable: true },
  cube: { one: 'cube', many: 'cubes', countable: true },
  bunch: { one: 'bunch', many: 'bunches' },
  handful: { one: 'handful', many: 'handfuls' },
  pinch: { one: 'pinch', many: 'pinches' },
  'to-taste': { one: 'to taste', many: 'to taste' },
};
