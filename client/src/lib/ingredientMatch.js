// Ingredient matching for What's In My Kitchen? and Explore's "Must include" filter.
// Ignores case, accents, punctuation and simple plurals, and knows common Nigerian/English
// alternative names. Phase 2: reuse this logic server-side (or a canonical-ingredient table).

/** Lowercase, strip accents and punctuation: "Ẹ̀fọ́ Riro!" -> "efo riro". */
export function normalizeText(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemWord(word) {
  if (word.length > 4 && word.endsWith('oes')) return word.slice(0, -2); // tomatoes -> tomato
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

export function stemPhrase(value) {
  return normalizeText(value).split(' ').filter(Boolean).map(stemWord).join(' ');
}

// Each group lists names that refer to the same thing in a kitchen.
const SYNONYM_GROUPS = [
  ['tatashe', 'red bell pepper', 'red pepper'], // not plain "bell pepper": ayamase uses green ones
  ['ata rodo', 'scotch bonnet', 'habanero'],
  ['iru', 'locust bean', 'dawadawa'],
  ['ugwu', 'fluted pumpkin', 'pumpkin leaf'],
  ['groundnut', 'peanut'],
  ['garri', 'gari'],
  ['chilli', 'chili'],
  ['spinach', 'efo', 'efo shoko', 'tete'],
  ['egusi', 'melon seed'],
  ['stock cube', 'seasoning cube', 'bouillon cube'],
  ['honey bean', 'oloyin', 'ewa oloyin'],
  ['plantain', 'dodo'],
  ['scent leaf', 'nchanwu', 'efinrin'],
].map((group) => group.map(stemPhrase));

function variantsOf(term) {
  const group = SYNONYM_GROUPS.find((names) => names.includes(term));
  return group ?? [term];
}

/** True when what the user typed refers to this recipe ingredient (whole-word phrase match). */
export function ingredientMatches(userTerm, ingredientName) {
  const term = stemPhrase(userTerm);
  if (!term) return false;
  const name = ` ${stemPhrase(ingredientName)} `;
  return variantsOf(term).some((variant) => name.includes(` ${variant} `));
}

