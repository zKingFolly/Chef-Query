// Painted-plate placeholders used wherever a recipe has no photo (UI-only; not stored on recipes).
// A palette is chosen from keywords in the title, falling back to the category, so recipes
// that users add later get a fitting plate too.

export const PALETTES = {
  jollof: { rim: '#efe6da', food: ['#ef6a2c', '#c23e12', '#842707'], flecks: ['#f4b740', '#6f9a25'] },
  egusi: { rim: '#2a221d', food: ['#e3c35a', '#c99a2a', '#8d6414'], flecks: ['#3f6e1b', '#b53a16'] },
  greens: { rim: '#efe6da', food: ['#4d7f26', '#2e561a', '#1a3510'], flecks: ['#d4471b', '#8bb53a'] },
  moimoi: { rim: '#3c6a26', food: ['#ea8a4e', '#d26a31', '#a44c1e'], flecks: [] },
  stew: { rim: '#2a221d', food: ['#5f8a2a', '#3e6419', '#22400c'], flecks: ['#e6c35a', '#b73a17'] },
  beans: { rim: '#efe6da', food: ['#a0522d', '#7a3b1f', '#4e2512'], flecks: ['#e07a2f'] },
  fried: { rim: '#2a221d', food: ['#f2b84b', '#dc8f22', '#a55e10'], flecks: ['#8a4a12'] },
  suya: { rim: '#efe6da', food: ['#a4451f', '#7b2f14', '#4a1a0a'], flecks: ['#e8d3a5', '#5e8f2a'] },
  pepperSoup: { rim: '#2a221d', food: ['#c9772f', '#9c5420', '#673312'], flecks: ['#4f7a1f', '#e6c79c'] },
  drink: { rim: '#efe6da', food: ['#9c1f3d', '#6f1229', '#430a18'], flecks: ['#f2b27a'] },
  swallow: { rim: '#2a221d', food: ['#f4e6b8', '#e5cf8c', '#c9ad62'], flecks: [] },
  yam: { rim: '#efe6da', food: ['#e8913a', '#c96a1f', '#8f4510'], flecks: ['#f3dba0', '#5c8a26'] },
  okra: { rim: '#2a221d', food: ['#7fae3a', '#55861f', '#2f5310'], flecks: ['#d9562a', '#c8e07a'] },
};

const KEYWORDS = [
  [/jollof|coconut rice|fried rice/, 'jollof'],
  [/egusi/, 'egusi'],
  [/efo|edikang|vegetable soup|afang/, 'greens'],
  [/okra|ogbono/, 'okra'],
  [/ayamase|ofada/, 'stew'],
  [/moi ?moi/, 'moimoi'],
  [/agoyin|beans|ewa/, 'beans'],
  [/dodo|plantain|akara|puff|chin ?chin/, 'fried'],
  [/suya|kilishi|asun/, 'suya'],
  [/pepper soup/, 'pepperSoup'],
  [/zobo|kunu|chapman|drink/, 'drink'],
  [/eba|fufu|amala|semo|pounded/, 'swallow'],
  [/yam|asaro|potato/, 'yam'],
];

const CATEGORY_FALLBACK = {
  'soups-stews': 'egusi',
  'rice-dishes': 'jollof',
  swallow: 'swallow',
  'street-food': 'fried',
  breakfast: 'fried',
  'small-chops': 'fried',
  'beans-legumes': 'beans',
  'yam-tubers': 'yam',
  'grills-suya': 'suya',
  'pepper-soup': 'pepperSoup',
  vegetarian: 'greens',
  drinks: 'drink',
};

export function pickPalette({ title = '', category } = {}) {
  const text = title.toLowerCase();
  const match = KEYWORDS.find(([pattern]) => pattern.test(text));
  return PALETTES[match?.[1] ?? CATEGORY_FALLBACK[category] ?? 'jollof'];
}

const FLECK_SPOTS = [
  [32, 38],
  [64, 30],
  [55, 66],
  [30, 64],
  [70, 52],
  [46, 24],
];

/** Layered radial gradients: flecks of garnish over a shaded base. */
export function foodBackground(palette, seed = 0) {
  const flecks = palette.flecks.flatMap((color, colorIndex) =>
    [0, 1].map((n) => {
      const [x, y] = FLECK_SPOTS[(seed + colorIndex * 2 + n) % FLECK_SPOTS.length];
      return `radial-gradient(circle at ${x}% ${y}%, ${color} 0 3%, transparent 4%)`;
    }),
  );
  const [light, mid, dark] = palette.food;
  return [...flecks, `radial-gradient(circle at 40% 38%, ${light}, ${mid} 58%, ${dark} 100%)`].join(', ');
}

export function seedFrom(text = '') {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return hash;
}
