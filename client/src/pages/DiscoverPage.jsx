import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CookingPot, Plus, Search, SquarePlus, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import { getRecipes } from '../services/recipeService';
import { CATEGORIES, getCategoryLabel } from '../lib/categories';
import { formatDuration, formatShortDate } from '../lib/format';
import SearchBar from '../components/SearchBar';
import RecipeImage from '../components/RecipeImage';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import ErrorState from '../components/ui/ErrorState';
import Button from '../components/ui/Button';

const QUICK_SEARCHES = ['jollof', 'egusi', 'beans', 'plantain', 'pepper soup'];

function greeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name.split(' ')[0]}` : part;
}

function SectionHeading({ id, eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="label-caps text-lime-ink">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl font-bold sm:text-4xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

function SeeAll({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-ink underline-offset-4 hover:underline"
    >
      {children} <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

/* ---------- Ways in: Kitchen leads; Budget and Explore follow ---------- */

function WaysIn() {
  return (
    <section aria-label="Ways to find a meal" className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-2">
      <Link
        to="/kitchen"
        className="group relative flex flex-col justify-between gap-8 overflow-hidden rounded-panel border border-line bg-surface p-6 transition-colors hover:border-lime/60 sm:p-8 lg:row-span-2"
      >
        <div>
          <CookingPot className="size-7 text-lime-ink" strokeWidth={1.6} aria-hidden="true" />
          <h2 className="mt-5 text-3xl font-bold sm:text-4xl">What&apos;s In My Kitchen?</h2>
          <p className="mt-3 max-w-sm text-ink-2">Tell us what you have. We&apos;ll show what you can cook, and what you&apos;d still need.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-hidden="true">
          {['rice', 'tomatoes', 'onions', 'eggs'].map((item) => (
            <span key={item} className="inline-flex items-center gap-1 rounded-lg bg-lime/15 px-2.5 py-1 text-sm font-semibold text-lime-ink">
              <Plus className="size-3.5" /> {item}
            </span>
          ))}
          <span className="ml-auto grid size-11 place-items-center rounded-full bg-lime text-[#141a04] transition-transform group-hover:-rotate-45">
            <ArrowRight className="size-5" />
          </span>
        </div>
      </Link>

      <Link
        to="/budget"
        className="group flex items-center gap-5 rounded-panel border border-line bg-surface p-6 transition-colors hover:border-primary/60"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary-ink">
          <Wallet className="size-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="flex-1">
          <span className="block font-display text-2xl font-bold">Cook on a budget</span>
          <span className="mt-1 block text-sm text-ink-2">Pick a naira budget and see meals that fit.</span>
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-ink-3 transition-colors group-hover:text-primary-ink" aria-hidden="true" />
      </Link>

      <Link
        to="/explore"
        className="group flex items-center gap-5 rounded-panel border border-line bg-surface p-6 transition-colors hover:border-primary/60"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface-2 text-ink">
          <Search className="size-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="flex-1">
          <span className="block font-display text-2xl font-bold">Browse every recipe</span>
          <span className="mt-1 block text-sm text-ink-2">Filter by time, difficulty and ingredients.</span>
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-ink-3 transition-colors group-hover:text-primary-ink" aria-hidden="true" />
      </Link>
    </section>
  );
}

/* ---------- Categories: a shelf of small plates ---------- */

function CategoryShelf() {
  const recipes = useAsync(() => getRecipes({ limit: 48, sort: 'newest' }));
  const items = recipes.data?.items ?? [];
  const categories = CATEGORIES.map((category) => ({
    ...category,
    recipe: items.find((recipe) => recipe.category === category.slug
      || (category.slug === 'vegetarian' && recipe.dietary?.includes('vegetarian'))),
  })).filter((category) => recipes.status === 'loading' || category.recipe);

  return (
    <section aria-labelledby="categories-title">
      <SectionHeading id="categories-title" eyebrow="Browse" title="By category" />
      {recipes.status === 'error' ? (
        <ErrorState className="mt-6" message={recipes.error?.message || 'Categories could not be loaded.'} onRetry={recipes.reload} />
      ) : (
      <ul aria-busy={recipes.status === 'loading'} className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 scrollbar-none sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0">
        {categories.map((category) => (
          <li key={category.slug} className="shrink-0">
            <Link
              to={`/explore?category=${category.slug}`}
              className="group flex w-26 flex-col items-center gap-3 rounded-card px-2 py-3 text-center transition-colors hover:bg-surface"
            >
              {category.recipe
                ? <RecipeImage recipe={category.recipe} showCredit={false} className="w-16 transition-transform duration-500 group-hover:rotate-12" />
                : <span aria-hidden="true" className="block aspect-square w-16 animate-pulse rounded-full bg-surface-2" />}
              <span className="text-sm leading-tight font-medium text-ink-2 group-hover:text-ink">{category.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}

/* ---------- Cooks' favourites: card grid ---------- */

function Favourites() {
  const popular = useAsync(() => getRecipes({ sort: 'popular', limit: 8 }));

  return (
    <section aria-labelledby="popular-title">
      <SectionHeading
        id="popular-title"
        eyebrow="Most saved"
        title="Cooks' favourites"
        action={<SeeAll to="/explore?sort=popular">See all</SeeAll>}
      />
      {popular.status === 'error' ? (
        <ErrorState className="mt-6" message={popular.error?.message} onRetry={popular.reload} />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy={popular.status === 'loading'}>
          {popular.status === 'loading'
            ? Array.from({ length: 4 }, (_, index) => <RecipeCardSkeleton key={index} />)
            : popular.data.items.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>
      )}
    </section>
  );
}

/* ---------- Recently added: compact list beside the add-recipe invitation ---------- */

function RecentlyAdded() {
  const recent = useAsync(() => getRecipes({ sort: 'newest', limit: 5 }));

  return (
    <section aria-labelledby="recent-title" className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-8">
      <div className="min-w-0">
        <SectionHeading
          id="recent-title"
          eyebrow="Fresh"
          title="Recently added"
          action={<SeeAll to="/explore?sort=newest">See all</SeeAll>}
        />
        {recent.status === 'error' ? (
          <ErrorState className="mt-6" message={recent.error?.message} onRetry={recent.reload} />
        ) : (
          <ol className="mt-4" aria-busy={recent.status === 'loading'}>
            {recent.status === 'loading'
              ? Array.from({ length: 5 }, (_, index) => (
                  <li key={index} aria-hidden="true" className="flex items-center gap-4 border-b border-dashed border-line py-4">
                    <div className="size-14 animate-pulse rounded-full bg-surface-2" />
                    <div className="flex-1">
                      <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
                      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface-2" />
                    </div>
                  </li>
                ))
              : recent.data.items.map((recipe) => (
                  <li key={recipe.id} className="border-b border-dashed border-line last:border-0">
                    <Link to={`/recipes/${recipe.slug}`} className="group flex items-center gap-4 rounded-card py-3.5 sm:gap-5">
                      <RecipeImage recipe={recipe} className="w-14 shrink-0 transition-transform duration-500 group-hover:rotate-12" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-lg font-bold transition-colors group-hover:text-primary-ink">
                          {recipe.title}
                        </span>
                        <span className="block truncate text-sm text-ink-3">
                          {getCategoryLabel(recipe.category)} · {formatDuration(recipe.totalTime)} · by {recipe.author.fullName}
                        </span>
                      </span>
                      <time dateTime={recipe.createdAt} className="hidden shrink-0 text-sm text-ink-3 sm:block">
                        {formatShortDate(recipe.createdAt)}
                      </time>
                    </Link>
                  </li>
                ))}
          </ol>
        )}
      </div>

      <aside className="flex flex-col justify-between gap-8 rounded-panel bg-primary p-7 text-on-primary sm:p-8">
        <SquarePlus className="size-8" strokeWidth={1.6} aria-hidden="true" />
        <div>
          <h2 className="text-3xl leading-[1.3] font-bold">Got a recipe your family swears by?</h2>
          <p className="mt-3 font-medium opacity-80">Write it down with real quantities and clear steps. Save it as a draft until it&apos;s ready.</p>
          <Link
            to="/recipes/new"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-field bg-on-primary px-5 font-semibold text-[#f7f3ef] transition-transform hover:-translate-y-0.5 focus-visible:outline-on-primary"
          >
            Share a recipe <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </section>
  );
}

export default function DiscoverPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-14 px-5 pt-8 pb-12 sm:px-8 md:gap-20 md:pt-12 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-caps text-ink-3">{greeting(user?.fullName)}</p>
        <h1 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">
          What are we cooking <span className="text-primary-ink">today?</span>
        </h1>
        <SearchBar id="discover-search" className="mt-7" />
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-ink-3">Try:</span>
          {QUICK_SEARCHES.map((term) => (
            <Link
              key={term}
              to={`/explore?q=${encodeURIComponent(term)}`}
              className="font-medium text-ink-2 underline decoration-line decoration-dashed underline-offset-4 transition-colors hover:text-ink hover:decoration-primary"
            >
              {term}
            </Link>
          ))}
        </p>
      </header>

      <WaysIn />
      <CategoryShelf />
      <Favourites />
      <RecentlyAdded />

      {!user && (
        <p className="text-center text-sm text-ink-3">
          <Button as={Link} to="/signup" variant="ghost" size="sm">
            Create an account
          </Button>{' '}
          to save favourites and build collections.
        </p>
      )}
    </div>
  );
}
