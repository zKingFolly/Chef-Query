// Serving-size scaling helpers (landing demo now; recipe detail later).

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

export function scaleQuantity(quantity, fromServings, toServings) {
  if (quantity == null || !fromServings) return null;
  return (quantity * toServings) / fromServings;
}

/**
 * Formats a scaled quantity for reading in a kitchen.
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

/** Picks singular/plural unit text: unit = { one: 'cup', many: 'cups' } or a plain string. */
export function formatUnit(unit, value) {
  if (!unit) return '';
  if (typeof unit === 'string') return unit;
  return value != null && value <= 1 ? unit.one : unit.many;
}
