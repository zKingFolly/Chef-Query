import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Heart, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LIST_ITEM } from '../lib/motion';
import { useToast } from '../context/ToastContext';
import useAsync from '../hooks/useAsync';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { getFavourites, removeFavourite } from '../services/favouriteService';
import { formatShortDate } from '../lib/format';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import CardAction from '../components/ui/CardAction';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

const SORTS = [
  { value: 'recent', label: 'Recently saved' },
  { value: 'title', label: 'A to Z' },
  { value: 'quickest', label: 'Quickest first' },
];

export default function FavouritesPage() {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const [removed, setRemoved] = useState(() => new Set());
  const q = useDebouncedValue(query.trim());
  const favourites = useAsync(() => getFavourites({ q, sort }), [q, sort]);

  const remove = async (recipe) => {
    setRemoved((current) => new Set(current).add(recipe.id));
    try {
      await removeFavourite(recipe.id);
      toast(`Removed ${recipe.title} from Favourites`);
    } catch (error) {
      setRemoved((current) => {
        const next = new Set(current);
        next.delete(recipe.id);
        return next;
      });
      toast(error.message || 'Could not remove it. Try again.', { tone: 'error' });
    }
  };

  // Keep showing the previous list while a new search/sort loads (no flashing skeletons).
  const items = (favourites.data ?? []).filter(({ recipe }) => !removed.has(recipe.id));
  const firstLoad = favourites.status === 'loading' && !favourites.data;

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="label-caps text-lime-ink">Saved</p>
          <h1 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">Favourites</h1>
        </div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 font-semibold text-primary-ink underline-offset-4 hover:underline"
        >
          Organise them into collections <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-field border border-line bg-card px-3 transition-colors focus-within:border-primary">
          <Search className="size-4.5 text-ink-3" aria-hidden="true" />
          <label htmlFor="favourites-search" className="sr-only">
            Search your favourites
          </label>
          <input
            id="favourites-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your favourites"
            className="h-12 w-full bg-transparent text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
          />
        </div>
        <div className="relative">
          <label htmlFor="favourites-sort" className="sr-only">
            Sort favourites
          </label>
          <select
            id="favourites-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-12 w-full cursor-pointer appearance-none rounded-field border border-line bg-card pr-10 pl-4 text-sm font-medium text-ink transition-colors hover:border-ink-3 sm:w-auto"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
        </div>
      </div>

      <p className="mt-4 text-sm text-ink-3" aria-live="polite">
        {favourites.status === 'ready' && `${items.length} saved ${items.length === 1 ? 'recipe' : 'recipes'}${q ? ` matching “${q}”` : ''}`}
      </p>

      {favourites.status === 'error' && <ErrorState className="mt-6" message={favourites.error?.message} onRetry={favourites.reload} />}

      {firstLoad && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <RecipeCardSkeleton key={index} />
          ))}
        </div>
      )}

      {!firstLoad && favourites.status !== 'error' && items.length > 0 && (
        <ul className={`mt-6 grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${favourites.status === 'loading' ? 'opacity-60' : ''}`}>
          <AnimatePresence initial={false}>
            {items.map(({ recipe, savedAt }) => (
              <motion.li key={recipe.id} {...LIST_ITEM} className="flex flex-col">
                <RecipeCard
                  recipe={recipe}
                  action={
                    <CardAction label={`Remove ${recipe.title} from Favourites`} onClick={() => remove(recipe)} className="text-primary-ink">
                      <Heart className="size-4.5 fill-current" aria-hidden="true" />
                    </CardAction>
                  }
                />
                <p className="mt-2 px-3 text-xs text-ink-3">Saved {formatShortDate(savedAt)}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {favourites.status === 'ready' && items.length === 0 && (
        <div className="mt-6 flex flex-col items-start gap-4 rounded-panel border border-dashed border-line p-8">
          <Heart className="size-8 text-ink-3" strokeWidth={1.6} aria-hidden="true" />
          {q ? (
            <>
              <h2 className="text-2xl font-bold">No saved recipes match “{q}”</h2>
              <Button variant="secondary" onClick={() => setQuery('')}>
                Clear search
              </Button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold">Nothing saved yet</h2>
              <p className="max-w-md text-ink-2">Press Save on any recipe and it will wait for you here.</p>
              <Button as={Link} to="/discover">
                Find something to cook
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
