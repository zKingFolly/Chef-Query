import { Plus } from 'lucide-react';
import { UNITS } from '../../lib/units';
import Field from '../ui/Field';
import RowControls from './RowControls';

const UNIT_LABELS = Object.fromEntries(
  Object.entries(UNITS).map(([code, unit]) => [code, code === 'piece' ? 'whole / pieces' : unit.many]),
);

export default function IngredientsEditor({ rows, errors, onChange, onAdd, onMove, onRemove }) {
  return (
    <div>
      {/* Column headings on wider screens; each row keeps real labels for screen readers */}
      <div className="hidden grid-cols-[minmax(0,2fr)_6rem_9rem_minmax(0,1.4fr)_7.5rem] gap-3 px-1 pb-2 text-sm font-medium text-ink-2 lg:grid" aria-hidden="true">
        <span>Ingredient</span>
        <span>Amount</span>
        <span>Unit</span>
        <span>Note (optional)</span>
        <span />
      </div>
      <ol className="flex flex-col gap-3">
        {rows.map((row, index) => {
          const n = index + 1;
          const key = (field) => `ingredients.${index}.${field}`;
          const toTaste = row.unit === 'to-taste';
          return (
            <li
              key={row.id}
              className="grid gap-3 rounded-card border border-line bg-card p-3 lg:grid-cols-[minmax(0,2fr)_6rem_9rem_minmax(0,1.4fr)_7.5rem] lg:items-start lg:border-0 lg:bg-transparent lg:p-0"
            >
              <Field
                id={`rf-ingredients-${index}-name`}
                label={`Ingredient ${n}`}
                labelClassName="lg:sr-only"
                value={row.name}
                onChange={(event) => onChange(index, { name: event.target.value })}
                error={errors[key('name')]}
                placeholder={index === 0 ? 'e.g. Long-grain parboiled rice' : ''}
              />
              <div className="grid grid-cols-2 gap-3 lg:contents">
                <Field
                  id={`rf-ingredients-${index}-quantity`}
                  label={`Amount for ingredient ${n}`}
                  labelClassName="lg:sr-only"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={toTaste ? '' : row.quantity}
                  disabled={toTaste}
                  onChange={(event) => onChange(index, { quantity: event.target.value })}
                  error={errors[key('quantity')]}
                  placeholder={toTaste ? '—' : '2'}
                />
                <Field
                  as="select"
                  id={`rf-ingredients-${index}-unit`}
                  label={`Unit for ingredient ${n}`}
                  labelClassName="lg:sr-only"
                  value={row.unit}
                  onChange={(event) =>
                    onChange(index, { unit: event.target.value, ...(event.target.value === 'to-taste' ? { quantity: '' } : {}) })
                  }
                  error={errors[key('unit')]}
                >
                  {Object.entries(UNIT_LABELS).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </Field>
              </div>
              <Field
                id={`rf-ingredients-${index}-note`}
                label={`Note for ingredient ${n} (optional)`}
                labelClassName="lg:sr-only"
                value={row.note}
                onChange={(event) => onChange(index, { note: event.target.value })}
                placeholder="e.g. sliced"
              />
              <div className="flex justify-end lg:pt-1">
                <RowControls
                  label={`ingredient ${n}`}
                  index={index}
                  count={rows.length}
                  onMove={onMove}
                  onRemove={onRemove}
                  canRemove={rows.length > 1}
                />
              </div>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={onAdd}
        className="mt-4 inline-flex items-center gap-1.5 rounded-field border border-dashed border-line px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-primary hover:text-ink"
      >
        <Plus className="size-4" aria-hidden="true" /> Add ingredient
      </button>
    </div>
  );
}
