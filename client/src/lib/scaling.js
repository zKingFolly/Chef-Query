// Serving-size scaling helpers (landing demo, recipe detail, Cooking Mode checklist).
import { UNITS } from './units';

const FRACTIONS = [
  [0, ''],
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [1, ''],
];

/**
 * Formats a number for reading in a kitchen.
 * - `countable` items (eggs, bay leaves) round to whole numbers, minimum 1.
 * - Other values snap to the nearest common fraction (⅛ ¼ ⅓ ½ ⅔ ¾); tiny amounts show as ⅛.
 */
export function formatQuantity(value, { countable = false } = {}) {
  if (value == null) return '';
  if (countable) return String(Math.max(1, Math.round(value)));

  const whole = Math.floor(value);
  const remainder = value - whole;
  let nearest = FRACTIONS[0];
  for (const fraction of FRACTIONS) {
    if (Math.abs(remainder - fraction[0]) < Math.abs(remainder - nearest[0])) nearest = fraction;
  }
  if (nearest[0] === 1) return String(whole + 1);
  if (whole === 0 && !nearest[1]) return '⅛'; // never show "0" for a real amount
  return `${whole || ''}${nearest[1]}`;
}

/**
 * "2½ cups", "800 g", "3", "to taste" for an ingredient { quantity, unit },
 * scaled by `factor` (targetServings / recipeServings).
 */
export function formatAmount({ quantity, unit }, factor = 1) {
  const definition = UNITS[unit] ?? { one: unit ?? '', many: unit ?? '' };
  if (quantity == null) return definition.one;

  const value = quantity * factor;
  let amount;
  if (definition.metric) {
    amount = value >= 20 ? String(Math.round(value / 5) * 5) : String(Math.round(value * 10) / 10);
  } else {
    amount = formatQuantity(value, { countable: definition.countable });
  }
  const label = value <= 1 ? definition.one : definition.many;
  return label ? `${amount} ${label}` : amount;
}
