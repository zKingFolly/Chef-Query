import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Clock, Info, Wallet } from 'lucide-react';
import useAsync from '../hooks/useAsync';
import { getBudgetMeals } from '../services/recipeService';
import { BUDGET_PRESETS, MAX_BUDGET, parseNaira } from '../lib/budget';
import { formatDuration, formatLongDate, formatNaira } from '../lib/format';
import RecipeImage from '../components/RecipeImage';
import { TIME_OPTIONS } from '../components/explore/FilterPanel';
import ServingsStepper, { MAX_SERVINGS } from '../components/recipe/ServingsStepper';
import OptionGroup from '../components/ui/OptionGroup';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

const IDLE = Promise.resolve(null);

function readSearch(params) {
  const budget = parseNaira(params.get('budget') ?? '');
  const servings = Number.parseInt(params.get('servings'), 10);
  return {
    budget: budget > 0 && budget <= MAX_BUDGET ? budget : null,
    servings: servings >= 1 && servings <= MAX_SERVINGS ? servings : 4,
    maxTime: TIME_OPTIONS.some((option) => option.value === params.get('maxTime')) ? params.get('maxTime') : '',
  };
}

function validateBudget(raw) {
  if (!String(raw).trim()) return 'Choose a budget or enter an amount.';
  const amount = parseNaira(raw);
  if (Number.isNaN(amount)) return 'Enter the amount in numbers, like 3500.';
  if (amount <= 0) return 'Enter an amount above ₦0.';
  if (amount > MAX_BUDGET) return 'Enter ₦1,000,000 or less.';
  return null;
}

function BudgetResult({ result, over }) {
  const [open, setOpen] = useState(false);
  const { recipe, estimate, difference } = result;
  const panelId = `breakdown-${recipe.id}`;

  return (
    <li className="group relative rounded-panel border border-line bg-surface p-4 transition-colors hover:border-ink-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-primary sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center sm:gap-5">
        <RecipeImage recipe={recipe} className="hidden w-full sm:block" />
        <div className="min-w-0">
          <h3 className="text-xl leading-[1.3] font-bold sm:text-2xl">
            <Link
              to={`/recipes/${recipe.slug}`}
              className="outline-none transition-colors group-hover:text-primary-ink after:absolute after:inset-0 after:rounded-panel"
            >
              {recipe.title}
            </Link>
          </h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink-3">
            <Clock className="size-3.5" aria-hidden="true" /> {formatDuration(recipe.totalTime)} · recipe serves {recipe.servings}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="label-caps text-ink-3">Estimate for {estimate.servings}</p>
          <p className="font-display text-3xl font-bold tabular-nums">≈ {formatNaira(estimate.total)}</p>
          <p className="text-sm text-ink-2">{formatNaira(estimate.perServing)} per serving</p>
          <p
            className={`mt-2 inline-block rounded-lg px-2.5 py-1 text-xs font-semibold ${
              over ? 'bg-danger/12 text-danger' : 'bg-lime/15 text-lime-ink'
            }`}
          >
            {over ? `${formatNaira(-difference)} over budget` : difference === 0 ? 'Exactly on budget' : `${formatNaira(difference)} under budget`}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-4 border-t border-dashed border-line pt-3">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-ink-2 hover:text-ink"
        >
          Cost breakdown
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <div id={panelId} className={open ? 'mt-3' : 'hidden'}>
          <table className="w-full text-sm">
            <caption className="sr-only">Estimated cost per ingredient for {estimate.servings} servings</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col">Estimated cost</th>
              </tr>
            </thead>
            <tbody>
              {estimate.breakdown.map((line) => (
                <tr key={line.ingredientId} className="border-b border-dashed border-line last:border-0">
                  <th scope="row" className="py-2 text-left font-normal text-ink-2">
                    {line.name}
                  </th>
                  <td className="py-2 text-right font-semibold text-ink tabular-nums">{formatNaira(line.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {estimate.unpriced.length > 0 && (
            <p className="mt-2 text-sm text-ink-3">Not priced: {estimate.unpriced.join(', ')}</p>
          )}
        </div>
        <p className="mt-3 text-xs text-ink-3">
          Estimate · prices last updated {formatLongDate(estimate.updatedAt)} · {estimate.location} · Source: {estimate.source}
        </p>
      </div>
    </li>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="mt-6 flex flex-col gap-4" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <li key={index} className="flex items-center gap-5 rounded-panel border border-line bg-surface p-5">
          <div className="hidden size-24 animate-pulse rounded-full bg-surface-2 sm:block" />
          <div className="flex-1">
            <div className="h-6 w-1/2 animate-pulse rounded bg-surface-2" />
            <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-surface-2" />
          </div>
          <div className="h-10 w-24 animate-pulse rounded bg-surface-2" />
        </li>
      ))}
    </ul>
  );
}

export default function BudgetPage() {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => readSearch(params), [params]);

  const [amount, setAmount] = useState(search.budget ? String(search.budget) : '');
  const [servings, setServings] = useState(search.servings);
  const [maxTime, setMaxTime] = useState(search.maxTime);
  const [error, setError] = useState('');

  const results = useAsync(
    () =>
      search.budget
        ? getBudgetMeals({
            budget: search.budget,
            servings: search.servings,
            maxTime: search.maxTime ? Number(search.maxTime) : undefined,
          })
        : IDLE,
    [params.toString()],
  );

  const submit = (event) => {
    event.preventDefault();
    const problem = validateBudget(amount);
    setError(problem ?? '');
    if (problem) {
      document.getElementById('budget-amount')?.focus();
      return;
    }
    const next = new URLSearchParams({ budget: String(parseNaira(amount)), servings: String(servings) });
    if (maxTime) next.set('maxTime', maxTime);
    setParams(next);
  };

  const selectedPreset = BUDGET_PRESETS.find((preset) => String(preset.amount) === String(parseNaira(amount)))?.amount;
  const data = results.data;
  // Right after submitting, one render still holds the idle (null) result before the fetch starts.
  const status = results.status === 'ready' && !data ? 'loading' : results.status;

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-caps text-lime-ink">Budget Meals</p>
        <h1 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">
          Meals that fit what you <span className="text-primary-ink">can spend.</span>
        </h1>
      </header>

      <p className="mt-6 flex max-w-3xl items-start gap-3 rounded-field border border-dashed border-line px-4 py-3 text-sm text-ink-2">
        <Info className="mt-0.5 size-4 shrink-0 text-lime-ink" aria-hidden="true" />
        <span>
          <strong className="text-ink">Prices here are sample data</strong> while real price sources are set up. Every
          figure is an estimate, shown with its date and source. Real market prices vary.
        </span>
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
        <form onSubmit={submit} noValidate className="flex flex-col gap-6 lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-panel border border-line bg-surface p-5 sm:p-6">
            <fieldset>
              <legend className="label-caps mb-3 text-ink-3">Budget</legend>
              <div className="grid grid-cols-2 gap-2">
                {BUDGET_PRESETS.map((preset) => {
                  const selected = selectedPreset === preset.amount;
                  return (
                    <label
                      key={preset.amount}
                      className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                        selected ? 'border-primary bg-primary/12 text-primary-ink' : 'border-line text-ink-2 hover:border-ink-3 hover:text-ink'
                      }`}
                    >
                      <input
                        type="radio"
                        name="budget-preset"
                        checked={selected}
                        onChange={() => {
                          setAmount(String(preset.amount));
                          setError('');
                        }}
                        className="sr-only"
                      />
                      {preset.label}
                    </label>
                  );
                })}
              </div>
              <label htmlFor="budget-amount" className="mt-4 mb-2 block text-sm font-medium text-ink">
                Or enter an amount
              </label>
              <div
                className={`flex items-center rounded-field border bg-card transition-colors focus-within:border-primary ${
                  error ? 'border-danger' : 'border-line'
                }`}
              >
                <span className="pl-4 font-semibold text-ink-3" aria-hidden="true">
                  ₦
                </span>
                <input
                  id="budget-amount"
                  inputMode="numeric"
                  autoComplete="off"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="3,500"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'budget-error' : undefined}
                  className="h-12 w-full bg-transparent px-2 text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
                />
              </div>
              {error && (
                <p id="budget-error" className="mt-1.5 text-sm text-danger">
                  {error}
                </p>
              )}
            </fieldset>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-dashed border-line pt-5">
              <span id="budget-servings-label" className="text-sm font-medium text-ink">
                People to feed
              </span>
              <ServingsStepper value={servings} onChange={setServings} labelId="budget-servings-label" />
            </div>

            <OptionGroup
              legend="Cooking time"
              name="budget-time"
              options={TIME_OPTIONS}
              value={maxTime}
              onChange={setMaxTime}
              className="mt-6 border-t border-dashed border-line pt-5"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" loading={status === 'loading' && Boolean(search.budget)}>
            <Wallet className="size-5" aria-hidden="true" /> Find meals
          </Button>
        </form>

        <section aria-labelledby="budget-results-title" className="min-w-0">
          {!search.budget ? (
            <div className="flex flex-col items-start gap-4 rounded-panel border border-dashed border-line p-6 sm:p-8">
              <Wallet className="size-8 text-lime-ink" strokeWidth={1.6} aria-hidden="true" />
              <h2 id="budget-results-title" className="text-2xl font-bold">
                How much do you want to spend?
              </h2>
              <p className="max-w-lg text-ink-2">
                Pick a budget and how many people you&apos;re feeding, then press <strong className="text-ink">Find meals</strong>.
                You&apos;ll see each meal&apos;s estimated total and cost per serving, and anything over budget is marked
                clearly.
              </p>
            </div>
          ) : (
            <>
              <h2 id="budget-results-title" className="text-2xl font-bold" aria-live="polite">
                {status === 'loading'
                  ? 'Working out the costs…'
                  : status === 'error'
                    ? 'Results unavailable'
                    : `${data.withinBudget.length} ${data.withinBudget.length === 1 ? 'meal' : 'meals'} for ${data.servings} within ${formatNaira(data.budget)}`}
              </h2>

              {status === 'error' && (
                <ErrorState className="mt-6" message={results.error?.message} onRetry={results.reload} />
              )}
              {status === 'loading' && <ResultsSkeleton />}

              {status === 'ready' && (
                <>
                  {data.withinBudget.length ? (
                    <ul className="mt-6 flex flex-col gap-4">
                      {data.withinBudget.map((result) => (
                        <BudgetResult key={result.recipe.id} result={result} />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 max-w-xl text-ink-2">
                      Nothing fits {formatNaira(data.budget)} for {data.servings} yet. Try a higher budget, fewer people or a
                      longer cooking time. The closest options are below.
                    </p>
                  )}

                  {data.overBudget.length > 0 && (
                    <section aria-labelledby="over-title" className="mt-12">
                      <h3 id="over-title" className="text-xl font-bold">
                        Over your budget
                      </h3>
                      <p className="mt-1 text-sm text-ink-3">Shown for comparison, cheapest first.</p>
                      <ul className="mt-4 flex flex-col gap-4">
                        {data.overBudget.map((result) => (
                          <BudgetResult key={result.recipe.id} result={result} over />
                        ))}
                      </ul>
                    </section>
                  )}

                  {data.unavailable.length > 0 && (
                    <section aria-labelledby="unavailable-title" className="mt-12">
                      <h3 id="unavailable-title" className="text-xl font-bold">
                        Estimate unavailable
                      </h3>
                      <p className="mt-1 text-sm text-ink-3">
                        We don&apos;t have reliable prices for these yet, so we don&apos;t show a figure.
                      </p>
                      <ul className="mt-3">
                        {data.unavailable.map((recipe) => (
                          <li key={recipe.id} className="border-b border-dashed border-line last:border-0">
                            <Link
                              to={`/recipes/${recipe.slug}`}
                              className="group flex items-center justify-between gap-4 py-3.5"
                            >
                              <span className="font-display text-lg font-bold transition-colors group-hover:text-primary-ink">
                                {recipe.title}
                              </span>
                              <span className="text-sm text-ink-3">No estimate</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
