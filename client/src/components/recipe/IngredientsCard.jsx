import { useState } from 'react';
import { ChevronDown, Replace } from 'lucide-react';
import { formatAmount } from '../../lib/scaling';
import ServingsStepper from './ServingsStepper';

function IngredientRow({ ingredient, factor, swaps }) {
  const [open, setOpen] = useState(false);
  const panelId = `swaps-${ingredient.id}`;

  return (
    <li className="border-b border-dashed border-line py-3.5 last:border-0">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-ink">{ingredient.name}</p>
            {ingredient.note && <p className="text-sm text-ink-3">{ingredient.note}</p>}
            {swaps.length > 0 && (
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls={panelId}
                className="mt-1.5 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-lime-ink print:hidden"
              >
                <Replace className="size-3.5" aria-hidden="true" />
                {swaps.length === 1 ? '1 swap' : `${swaps.length} swaps`}
                <ChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <span className="shrink-0 text-right font-semibold text-ink-2 tabular-nums">{formatAmount(ingredient, factor)}</span>
      </div>
      {swaps.length > 0 && (
        <ul id={panelId} className={`mt-3 ml-4.5 rounded-card bg-card p-3 print:block ${open ? '' : 'hidden'}`}>
          {swaps.map((swap) => (
            <li key={swap.id} className="border-b border-dashed border-line py-2 text-sm first:pt-0 last:border-0 last:pb-0">
              <span className="font-semibold text-ink">{swap.alternative}</span>
              {swap.note && <span className="text-ink-3">: {swap.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function IngredientsCard({ recipe, servings, onServingsChange }) {
  const factor = servings / recipe.servings;
  const swapsFor = (ingredientId) => recipe.substitutions.filter((swap) => swap.ingredientId === ingredientId);

  return (
    <section aria-labelledby="ingredients-title" className="rounded-panel border border-line bg-surface p-6 sm:p-8 print:border-0 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="ingredients-title" className="text-3xl font-bold">
          Ingredients
        </h2>
        <div className="flex items-center gap-3">
          <span id="servings-label" className="text-sm font-medium text-ink-2">
            Serves
          </span>
          <ServingsStepper value={servings} onChange={onServingsChange} labelId="servings-label" />
        </div>
      </div>

      {factor !== 1 && (
        <p className="mt-4 rounded-field bg-primary/10 px-4 py-3 text-sm text-ink-2" role="note">
          Scaled from {recipe.servings} to {servings} servings and rounded to kitchen-friendly amounts. Cooking times may
          change too.
        </p>
      )}

      <ul className="mt-4">
        {recipe.ingredients.map((ingredient) => (
          <IngredientRow key={ingredient.id} ingredient={ingredient} factor={factor} swaps={swapsFor(ingredient.id)} />
        ))}
      </ul>

      {recipe.substitutions.length > 0 && (
        <p className="mt-4 border-t border-line pt-4 text-sm text-ink-3">
          Swaps are suggestions from the recipe&apos;s creator. They may change the taste and are not guaranteed
          equivalents.
        </p>
      )}
    </section>
  );
}
