import { Plus, Trash2 } from 'lucide-react';
import { isEmptyIngredient } from '../../lib/recipeValidation';
import Field from '../ui/Field';

/** Creator-provided swaps, each tied to one ingredient of this recipe (Feature B). */
export default function SubstitutionsEditor({ rows, ingredients, errors, onChange, onAdd, onRemove }) {
  const options = ingredients.filter((ingredient) => !isEmptyIngredient(ingredient) && ingredient.name.trim());

  return (
    <div>
      {rows.length === 0 && (
        <p className="text-sm text-ink-3">
          No swaps yet. Add one if an ingredient can be replaced, for example habanero for scotch bonnet.
        </p>
      )}
      <ol className="flex flex-col gap-3">
        {rows.map((row, index) => {
          const n = index + 1;
          return (
            <li key={row.id} className="grid gap-3 rounded-card border border-line bg-card p-3 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-start">
              <Field
                as="select"
                id={`rf-substitutions-${index}-ingredientId`}
                label={`Swap ${n}: replaces`}
                value={row.ingredientId}
                onChange={(event) => onChange(index, { ingredientId: event.target.value })}
                error={errors[`substitutions.${index}.ingredientId`]}
              >
                <option value="">Choose ingredient</option>
                {options.map((ingredient) => (
                  <option key={ingredient.id} value={ingredient.id}>
                    {ingredient.name}
                  </option>
                ))}
              </Field>
              <Field
                id={`rf-substitutions-${index}-alternative`}
                label="Alternative"
                value={row.alternative}
                onChange={(event) => onChange(index, { alternative: event.target.value })}
                error={errors[`substitutions.${index}.alternative`]}
                placeholder="e.g. Habanero"
              />
              <Field
                id={`rf-substitutions-${index}-note`}
                label="How to use it (optional)"
                value={row.note}
                onChange={(event) => onChange(index, { note: event.target.value })}
                placeholder="e.g. Similar heat, slightly less fruity"
              />
              <button
                type="button"
                onClick={() => onRemove(index)}
                aria-label={`Remove swap ${n}`}
                className="grid size-10 place-items-center self-end justify-self-end rounded-xl text-ink-3 transition-colors hover:bg-surface-2 hover:text-danger md:mt-7 md:self-start"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={onAdd}
        disabled={!options.length}
        className="mt-4 inline-flex items-center gap-1.5 rounded-field border border-dashed border-line px-4 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-primary hover:text-ink disabled:opacity-40"
      >
        <Plus className="size-4" aria-hidden="true" /> Add a swap
      </button>
      {!options.length && <p className="mt-2 text-sm text-ink-3">Add ingredients first.</p>}
    </div>
  );
}
