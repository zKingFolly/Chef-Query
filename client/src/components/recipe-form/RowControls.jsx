import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';

const button =
  'grid size-10 place-items-center rounded-xl text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-30';

/** Move up / move down / remove for one row of a repeatable list. */
export default function RowControls({ label, index, count, onMove, onRemove, canRemove = true }) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={button} onClick={() => onMove(index, -1)} disabled={index === 0} aria-label={`Move ${label} up`}>
        <ArrowUp className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={button}
        onClick={() => onMove(index, 1)}
        disabled={index === count - 1}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`${button} hover:text-danger`}
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        aria-label={`Remove ${label}`}
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
