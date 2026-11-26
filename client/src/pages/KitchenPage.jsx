import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Clock, CookingPot, Plus, Search } from 'lucide-react';
import useAsync from '../hooks/useAsync';
import { findRecipesByIngredients } from '../services/recipeService';
import { getCategoryLabel } from '../lib/categories';
import { formatDuration } from '../lib/format';
import IngredientChipInput from '../components/IngredientChipInput';
import RecipeImage from '../components/RecipeImage';
import { TIME_OPTIONS } from '../components/explore/FilterPanel';
import OptionGroup from '../components/ui/OptionGroup';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

const QUICK_ADD = ['rice', 'onions', 'tomatoes', 'eggs', 'plantain', 'beans', 'palm oil', 'yam'];
const IDLE = Promise.resolve(null);

function readSearch(params) {
  return {
    have: (params.get('have') ?? '').split(',').map((item) => item.trim()).filter(Boolean),
    maxTime: TIME_OPTIONS.some((option) => option.value === params.get('maxTime')) ? params.get('maxTime') : '',
  };
}

function MatchMeter({ matched, total }) {
  return (
    <div className="flex h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
      <div className="bg-lime" style={{ width: `${(matched / total) * 100}%` }} />
    </div>
  );
}

function KitchenResult({ result, haveCount }) {
  const { recipe, matched, missing, usedIngredients, totalIngredients } = result;
  const complete = missing.length === 0;

  return (
    <li className="group relative grid gap-5 rounded-panel border border-line bg-surface p-4 transition-colors hover:border-ink-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary sm:grid-cols-[8rem_1fr] sm:p-5">
      <RecipeImage recipe={recipe} shape="frame" className="aspect-4/3 sm:aspect-square" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="label-caps text-lime-ink">{getCategoryLabel(recipe.category)}</p>
          <p className="inline-flex items-center gap-1 text-sm text-ink-3">
            <Clock className="size-3.5" aria-hidden="true" /> {formatDuration(recipe.totalTime)}
          </p>
        </div>
        <h3 className="mt-1 text-2xl leading-tight font-bold">
          <Link
            to={`/recipes/${recipe.slug}`}
            className="outline-none transition-colors group-hover:text-primary-ink after:absolute after:inset-0 after:rounded-panel"
          >
            {recipe.title}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm font-semibold text-ink">
            Uses {usedIngredients.length} of your {haveCount} {haveCount === 1 ? 'ingredient' : 'ingredients'}
          </p>
          <MatchMeter matched={matched.length} total={totalIngredients} />
        </div>

        <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <div>
            <p className="label-caps text-ink-3">You have</p>
            <p className="mt-1 text-ink-2">
              {matched.join(', ')}
            </p>
          </div>
          <div>
            <p className="label-caps text-ink-3">{complete ? 'Still needed' : `Still needed (${missing.length})`}</p>
            {complete ? (
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-lime-ink">
                <Check className="size-4" aria-hidden="true" /> Nothing. You have every listed ingredient
              </p>
            ) : (
              <p className="mt-1 text-ink-2">{missing.join(', ')}</p>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

function Explainer() {
  return (
    <div className="flex flex-col items-start gap-5 rounded-panel border border-dashed border-line p-6 sm:p-8">
      <CookingPot className="size-8 text-lime-ink" strokeWidth={1.6} aria-hidden="true" />
      <div>
        <h2 className="text-2xl font-bold">Start with what you have</h2>
        <p className="mt-2 max-w-lg text-ink-2">
          Add the ingredients in your kitchen, then press <strong className="text-ink">Find recipes</strong>. We&apos;ll
          rank recipes by how many of them they use and list anything you&apos;d still need to buy. Nothing is
          hidden: if a recipe needs something you don&apos;t have, you&apos;ll see it.
        </p>
      </div>
      <ol className="grid w-full gap-3 text-sm text-ink-2 sm:grid-cols-3">
        {['Add ingredients as chips', 'Choose a time limit if you like', 'Open a recipe and start cooking'].map((text, index) => (
          <li key={text} className="flex gap-3 border-t border-dashed border-line pt-3">
            <span className="font-display font-bold text-primary-ink">{index + 1}</span>
            {text}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function KitchenPage() {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => readSearch(params), [params]);

  // The form is edited locally; results only change when "Find recipes" is pressed (spec).
  const [ingredients, setIngredients] = useState(search.have);
  const [maxTime, setMaxTime] = useState(search.maxTime);
  const [formError, setFormError] = useState('');

  const results = useAsync(
    () =>
      search.have.length
        ? findRecipesByIngredients({
            ingredients: search.have,
            maxTime: search.maxTime ? Number(search.maxTime) : undefined,
          })
        : IDLE,
    [params.toString()],
  );

  const submit = (event) => {
    event.preventDefault();
    if (!ingredients.length) {
      setFormError('Add at least one ingredient first.');
      return;
    }
    setFormError('');
    const next = new URLSearchParams({ have: ingredients.join(',') });
    if (maxTime) next.set('maxTime', maxTime);
    setParams(next);
  };

  const quickAdd = QUICK_ADD.filter((item) => !ingredients.some((existing) => existing.toLowerCase() === item));
  const items = results.data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-caps text-lime-ink">What&apos;s In My Kitchen?</p>
        <h1 className="mt-3 text-5xl leading-[0.95] font-bold sm:text-6xl">
          Cook with what you <span className="text-primary-ink">already have.</span>
        </h1>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
        <form onSubmit={submit} noValidate className="flex flex-col gap-6 lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-panel border border-line bg-surface p-5 sm:p-6">
            <IngredientChipInput
              id="kitchen-ingredients"
              label="Ingredients you have"
              value={ingredients}
              onChange={(next) => {
                setIngredients(next);
                if (next.length) setFormError('');
              }}
              placeholder="e.g. rice, tomatoes"
              hint="Press Enter or comma after each one."
            />
            {quickAdd.length > 0 && (
              <div className="mt-4">
                <p className="label-caps text-ink-3">Quick add</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {quickAdd.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIngredients((current) => [...current, item])}
                      className="inline-flex items-center gap-1 rounded-lg border border-dashed border-line px-2.5 py-1 text-sm text-ink-2 transition-colors hover:border-lime hover:text-ink"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <OptionGroup
              legend="Cooking time"
              name="kitchen-time"
              options={TIME_OPTIONS}
              value={maxTime}
              onChange={setMaxTime}
              className="mt-6 border-t border-dashed border-line pt-5"
            />
          </div>

          {formError && (
            <p role="alert" className="-mt-2 text-sm text-danger">
              {formError}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" loading={results.status === 'loading' && search.have.length > 0}>
            <Search className="size-5" aria-hidden="true" /> Find recipes
          </Button>
        </form>

        <section aria-labelledby="kitchen-results-title" className="min-w-0">
          {!search.have.length ? (
            <>
              <h2 id="kitchen-results-title" className="sr-only">
                Results
              </h2>
              <Explainer />
            </>
          ) : (
            <>
              <h2 id="kitchen-results-title" className="text-2xl font-bold" aria-live="polite">
                {results.status === 'loading'
                  ? 'Looking through recipes…'
                  : results.status === 'error'
                    ? 'Results unavailable'
                    : items.length
                      ? `${items.length} ${items.length === 1 ? 'recipe uses' : 'recipes use'} your ingredients`
                      : 'No recipes use those ingredients yet'}
              </h2>
              <p className="mt-1 text-sm text-ink-3">Searching with: {search.have.join(', ')}</p>

              {results.status === 'error' && (
                <ErrorState className="mt-6" message={results.error?.message} onRetry={results.reload} />
              )}

              {results.status === 'loading' && (
                <ul className="mt-6 flex flex-col gap-4" aria-hidden="true">
                  {Array.from({ length: 3 }, (_, index) => (
                    <li key={index} className="grid gap-5 rounded-panel border border-line bg-surface p-5 sm:grid-cols-[8rem_1fr]">
                      <div className="aspect-square animate-pulse rounded-card bg-surface-2" />
                      <div>
                        <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
                        <div className="mt-3 h-6 w-1/2 animate-pulse rounded bg-surface-2" />
                        <div className="mt-5 h-3 w-full animate-pulse rounded bg-surface-2" />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {results.status === 'ready' &&
                (items.length ? (
                  <ul className="mt-6 flex flex-col gap-4">
                    {items.map((result) => (
                      <KitchenResult key={result.recipe.id} result={result} haveCount={search.have.length} />
                    ))}
                  </ul>
                ) : (
                  <div className="mt-6 rounded-panel border border-dashed border-line p-8">
                    <p className="max-w-lg text-ink-2">
                      Try a broader ingredient (for example &quot;beans&quot; instead of a variety), add a few more items, or
                      remove the cooking-time limit.
                    </p>
                    <Link
                      to="/explore"
                      className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary-ink underline-offset-4 hover:underline"
                    >
                      Browse all recipes instead <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
