import { Minus, Plus } from 'lucide-react';

export const MAX_SERVINGS = 24;

export default function ServingsStepper({ value, onChange, labelId }) {
  const change = (delta) => onChange(Math.min(MAX_SERVINGS, Math.max(1, value + delta)));
  const buttonClass =
    'grid size-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-primary disabled:opacity-35 print:hidden';

  return (
    <div className="flex items-center gap-1.5" role="group" aria-labelledby={labelId}>
      <button type="button" onClick={() => change(-1)} disabled={value <= 1} aria-label="Fewer servings" className={buttonClass}>
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-12 text-center font-display text-xl font-bold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        onClick={() => change(1)}
        disabled={value >= MAX_SERVINGS}
        aria-label="More servings"
        className={buttonClass}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
