// Budget Meals presets (spec: configurable; suggested starting values). Amounts in whole naira.
export const BUDGET_PRESETS = [
  { amount: 1000, label: 'Under ₦1,000' },
  { amount: 2000, label: '₦2,000' },
  { amount: 5000, label: '₦5,000' },
  { amount: 10000, label: '₦10,000' },
];

export const MAX_BUDGET = 1_000_000;

/** "5,000" / "₦5000" / "5000.50" -> 5000 (whole naira), or NaN when not a number. */
export function parseNaira(value) {
  const cleaned = String(value).replace(/[₦,\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return Number.NaN;
  return Math.floor(Number(cleaned));
}
