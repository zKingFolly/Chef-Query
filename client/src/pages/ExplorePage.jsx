import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import useAsync from '../hooks/useAsync';
import { getRecipeFacets, getRecipes } from '../services/recipeService';
import { recordSearch } from '../services/historyService';
import { getCategoryLabel } from '../lib/categories';
import { formatDifficulty } from '../lib/format';
import SearchBar from '../components/SearchBar';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import FilterPanel, { TIME_OPTIONS } from '../components/explore/FilterPanel';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';
import Pagination from '../components/ui/Pagination';
import Sheet from '../components/ui/Sheet';

const PAGE_SIZE = 12;
const SORT_OPTIONS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Recently added' },
  { value: 'oldest', label: 'Oldest first' },
];
const SUGGESTIONS = ['jollof', 'egusi', 'plantain', 'beans', 'pepper soup', 'suya'];
const NO_FILTERS = { category: '', maxTime: '', difficulty: '', cuisine: '', ingredients: [] };

/* The URL is the source of truth, so searches are shareable and Back works. */
function readFilters(params) {
  const sort = params.get('sort');
  return {
    q: params.get('q')?.trim() ?? '',
    category: params.get('category') ?? '',
    maxTime: TIME_OPTIONS.some((option) => option.value === params.get('maxTime')) ? params.get('maxTime') : '',
    difficulty: params.get('difficulty') ?? '',
    cuisine: params.get('cuisine') ?? '',
    ingredients: (params.get('ingredients') ?? '').split(',').map((item) => item.trim()).filter(Boolean),
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : 'popular',
    page: Math.max(1, Number.parseInt(params.get('page'), 10) || 1),
  };
}

function toParams(filters) {
  const params = new URLSearchParams();
  for (const key of ['q', 'category', 'maxTime', 'difficulty', 'cuisine']) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (filters.ingredients.length) params.set('ingredients', filters.ingredients.join(','));
  if (filters.sort !== 'popular') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

function TryLinks() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <span className="text-ink-3">Try:</span>
      {SUGGESTIONS.map((term) => (
        <Link
          key={term}
          to={`/explore?q=${encodeURIComponent(term)}`}
          className="font-medium text-ink-2 underline decoration-line decoration-dashed underline-offset-4 transition-colors hover:text-ink hover:decoration-primary"
        >
          {term}
        </Link>
      ))}
    </p>
  );
}

function EmptyResults({ query, hasFilters, usesIngredients, onClearFilters, onClearSearch }) {
  return (
    <div className="mt-8 flex flex-col items-center rounded-panel border border-dashed border-line px-6 py-14 text-center">
      {/* An empty plate */}
      <div aria-hidden="true" className="size-24 rounded-full bg-surface-2 p-[9%]">
        <div className="size-full rounded-full border border-dashed border-ink-3/40" />
      </div>
      <h3 className="mt-6 text-2xl font-bold">Nothing on this plate yet</h3>
      <p className="mt-2 max-w-md text-ink-2">
        No recipes match {query ? <>“{query}”</> : 'your search'}
        {hasFilters ? ' with these filters' : ''}. Try fewer filters or a different word.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {hasFilters && <Button onClick={onClearFilters}>Clear filters</Button>}
        {query && (
          <Button variant="secondary" onClick={onClearSearch}>
            Clear search
          </Button>
        )}
      </div>
      {usesIngredients && (
        <Link
          to="/kitchen"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-ink underline-offset-4 hover:underline"
        >
          What&apos;s In My Kitchen? also shows recipes you can almost make <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
      <div className="mt-6">
        <TryLinks />
      </div>
    </div>
  );
}

export default function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const resultsRef = useRef(null);

  const results = useAsync(
    () =>
      getRecipes({
        q: filters.q,
        category: filters.category || undefined,
        cuisine: filters.cuisine || undefined,
        difficulty: filters.difficulty || undefined,
        maxTime: filters.maxTime ? Number(filters.maxTime) : undefined,
        ingredients: filters.ingredients,
        sort: filters.sort,
        page: filters.page,
        limit: PAGE_SIZE,
      }),
    [params.toString()],
  );
  const facets = useAsync(() => getRecipeFacets());

  // Me → History: remember searches for signed-in users (no-op when signed out).
  useEffect(() => {
    if (filters.q) recordSearch(filters.q).catch(() => {});
  }, [filters.q]);

  // Any filter or search change returns to page 1.
  const update = (patch) => setParams(toParams({ ...filters, page: 1, ...patch }));
  const clearFilters = () => update(NO_FILTERS);

  const goToPage = (page) => {
    setParams(toParams({ ...filters, page }));
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const activeFilters = [
    filters.category && { key: 'category', label: getCategoryLabel(filters.category), clear: { category: '' } },
    filters.maxTime && {
      key: 'time',
      label: TIME_OPTIONS.find((option) => option.value === filters.maxTime)?.label,
      clear: { maxTime: '' },
    },
    filters.difficulty && { key: 'difficulty', label: formatDifficulty(filters.difficulty), clear: { difficulty: '' } },
    filters.cuisine && { key: 'cuisine', label: filters.cuisine, clear: { cuisine: '' } },
    ...filters.ingredients.map((item) => ({
      key: `ingredient-${item}`,
      label: `With ${item}`,
      clear: { ingredients: filters.ingredients.filter((existing) => existing !== item) },
    })),
  ].filter(Boolean);
  const hasFilters = activeFilters.length > 0;

  const total = results.data?.total ?? 0;
  const summary =
    results.status === 'loading'
      ? 'Searching…'
      : results.status === 'error'
        ? 'Results unavailable'
        : `${total} ${total === 1 ? 'recipe' : 'recipes'}${filters.q ? ` for “${filters.q}”` : ''}`;

  const panel = (idPrefix) => (
    <FilterPanel idPrefix={idPrefix} filters={filters} cuisines={facets.data?.cuisines ?? []} onChange={update} />
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header>
        <p className="label-caps text-lime-ink">Explore</p>
        <h1 className="mt-3 text-5xl leading-[0.95] font-bold sm:text-6xl">Search recipes</h1>
        <SearchBar
          key={filters.q}
          id="explore-search"
          initialQuery={filters.q}
          onSearch={(q) => update({ q })}
          placeholder="Dish, ingredient, cuisine or category"
          className="mt-6 max-w-3xl"
        />
        {!filters.q && !hasFilters && (
          <div className="mt-4">
            <TryLinks />
          </div>
        )}
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-labelledby="filters-title" className="hidden lg:block">
          <div className="sticky top-8">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="filters-title" className="text-xl font-bold">
                Filters
              </h2>
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="text-sm font-semibold text-primary-ink hover:underline">
                  Clear all
                </button>
              )}
            </div>
            {panel('side')}
          </div>
        </aside>

        <section ref={resultsRef} aria-labelledby="results-title" className="min-w-0 scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-title" className="text-2xl font-bold" aria-live="polite">
              {summary}
            </h2>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setSheetOpen(true)} className="lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filters{hasFilters ? ` (${activeFilters.length})` : ''}
              </Button>
              <label htmlFor="explore-sort" className="sr-only">
                Sort recipes
              </label>
              <div className="relative">
                <select
                  id="explore-sort"
                  value={filters.sort}
                  onChange={(event) => update({ sort: event.target.value })}
                  className="h-11 cursor-pointer appearance-none rounded-field border border-line bg-card pr-10 pl-4 text-sm font-medium text-ink transition-colors hover:border-ink-3"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
              </div>
            </div>
          </div>

          {hasFilters && (
            <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {activeFilters.map((filter) => (
                <li key={filter.key}>
                  <button
                    type="button"
                    onClick={() => update(filter.clear)}
                    aria-label={`Remove filter: ${filter.label}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 py-1.5 pr-2 pl-3 text-sm font-medium text-ink transition-colors hover:border-primary"
                  >
                    {filter.label} <X className="size-3.5 text-ink-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearFilters} className="px-2 text-sm font-semibold text-primary-ink hover:underline">
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {results.status === 'error' && (
            <ErrorState className="mt-6" message={results.error?.message} onRetry={results.reload} />
          )}

          {results.status === 'loading' && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <RecipeCardSkeleton key={index} />
              ))}
            </div>
          )}

          {results.status === 'ready' &&
            (total === 0 ? (
              <EmptyResults
                query={filters.q}
                hasFilters={hasFilters}
                usesIngredients={filters.ingredients.length > 0}
                onClearFilters={clearFilters}
                onClearSearch={() => update({ q: '' })}
              />
            ) : (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {results.data.items.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination page={results.data.page} totalPages={results.data.totalPages} onChange={goToPage} />
                </div>
              </>
            ))}
        </section>
      </div>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        footer={
          <div className="flex gap-3">
            <Button variant="ghost" onClick={clearFilters} disabled={!hasFilters}>
              Clear all
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              {results.status === 'ready' ? `Show ${total} ${total === 1 ? 'recipe' : 'recipes'}` : 'Show results'}
            </Button>
          </div>
        }
      >
        {panel('sheet')}
      </Sheet>
    </div>
  );
}
