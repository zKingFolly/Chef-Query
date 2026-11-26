import { Plus } from 'lucide-react';
import Field from '../ui/Field';
import RowControls from './RowControls';

export default function StepsEditor({ rows, errors, onChange, onAdd, onMove, onRemove }) {
  return (
    <div>
      <ol className="flex flex-col gap-5">
        {rows.map((row, index) => {
          const n = index + 1;
          return (
            <li key={row.id} className="flex gap-3 sm:gap-4">
              <span
                aria-hidden="true"
                className="mt-8 grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-on-primary"
              >
                {n}
              </span>
              <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
                <Field
                  as="textarea"
                  id={`rf-steps-${index}-text`}
                  label={`Step ${n}`}
                  rows={3}
                  value={row.text}
                  onChange={(event) => onChange(index, { text: event.target.value })}
                  error={errors[`steps.${index}.text`]}
                  placeholder={index === 0 ? 'e.g. Blend the tomatoes, peppers and onion until smooth.' : ''}
                />
                <div>
                  <Field
                    id={`rf-steps-${index}-timerMinutes`}
                    label="Timer (min)"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="600"
                    value={row.timerMinutes}
                    onChange={(event) => onChange(index, { timerMinutes: event.target.value })}
                    error={errors[`steps.${index}.timerMinutes`]}
                    placeholder="Optional"
                  />
                  <div className="mt-2 flex justify-end">
                    <RowControls
                      label={`step ${n}`}
                      index={index}
                      count={rows.length}
                      onMove={onMove}
                      onRemove={onRemove}
                      canRemove={rows.length > 1}
                    />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 inline-flex items-center gap-1.5 rounded-field border border-dashed border-line px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-primary hover:text-ink"
      >
        <Plus className="size-4" aria-hidden="true" /> Add step
      </button>
    </div>
  );
}
