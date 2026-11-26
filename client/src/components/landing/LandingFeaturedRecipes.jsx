import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { getFeaturedRecipes } from '../../services/recipeService';
import { getCategoryLabel } from '../../lib/categories';
import { formatDifficulty, formatDuration } from '../../lib/format';
import useAsync from '../../hooks/useAsync';
import RecipeImage from '../RecipeImage';
import ErrorState from '../ui/ErrorState';
import Reveal from '../Reveal';

const ITEM_WIDTH = 'w-[76%] shrink-0 snap-start sm:w-[44%] md:w-[34%] lg:w-[27%] xl:w-[23%]';

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function RailItem({ recipe, index }) {
  return (
    <li className={`${ITEM_WIDTH} ${index % 2 ? 'md:pt-16' : ''}`}>
      <Link to={`/recipes/${recipe.slug}`} className="group block rounded-card">
        <div className="relative px-[7%] pt-8">
          {/* Outlined menu number behind the plate */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -left-1 font-display text-[6.5rem] leading-none font-bold text-transparent select-none [-webkit-text-stroke:1.5px_var(--cq-line)] transition-[-webkit-text-stroke-color] duration-300 group-hover:[-webkit-text-stroke-color:var(--cq-primary)]"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <RecipeImage
            recipe={recipe}
            className="relative drop-shadow-[0_18px_24px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-out group-hover:rotate-10"
          />
        </div>
        <p className="label-caps mt-6 text-lime-ink">{getCategoryLabel(recipe.category)}</p>
        <h3 className="mt-1.5 text-2xl leading-tight font-bold transition-colors group-hover:text-primary-ink">
          {recipe.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-2">{recipe.description}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-line pt-3 text-sm text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDuration(recipe.totalTime)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatDifficulty(recipe.difficulty)}</span>
          <span aria-hidden="true">·</span>
          <span>by {recipe.author.fullName}</span>
        </p>
      </Link>
    </li>
  );
}

function RailSkeleton() {
  return Array.from({ length: 4 }, (_, index) => (
    <li key={index} className={`${ITEM_WIDTH} ${index % 2 ? 'md:pt-16' : ''}`} aria-hidden="true">
      <div className="px-[7%] pt-8">
        <div className="aspect-square animate-pulse rounded-full bg-surface-2" />
      </div>
      <div className="mt-6 h-3 w-24 animate-pulse rounded bg-surface-2" />
      <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-surface-2" />
      <div className="mt-5 h-3 w-full animate-pulse rounded bg-surface-2" />
    </li>
  ));
}

export default function LandingFeaturedRecipes() {
  const featured = useAsync(() => getFeaturedRecipes({ limit: 8 }));
  const state = { status: featured.status, items: featured.data ?? [], message: featured.error?.message };
  const [scroll, setScroll] = useState({ progress: 0, atStart: true, atEnd: false });
  const railRef = useRef(null);

  const updateScroll = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    setScroll({
      progress: max > 0 ? rail.scrollLeft / max : 1,
      atStart: rail.scrollLeft <= 4,
      atEnd: rail.scrollLeft >= max - 4,
    });
  }, []);

  useEffect(() => {
    updateScroll();
    window.addEventListener('resize', updateScroll);
    return () => window.removeEventListener('resize', updateScroll);
  }, [updateScroll, featured.data]);

  const move = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  // Spec: hide the section when there are no recipes.
  if (state.status === 'ready' && state.items.length === 0) return null;

  return (
    <section aria-labelledby="featured-title" className="pb-16 md:pb-24">
      <Reveal className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-end">
        <div>
          <p className="label-caps text-lime-ink">Featured recipes</p>
          <h2 id="featured-title" className="mt-4 max-w-xl text-4xl leading-[0.95] font-bold sm:text-6xl">
            Straight from our cooks&apos; kitchens.
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/explore"
            className="font-semibold text-primary-ink underline-offset-4 hover:underline"
          >
            See all recipes
          </Link>
          {state.status === 'ready' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => move(-1)}
                disabled={scroll.atStart}
                aria-label="Previous recipes"
                aria-controls="featured-rail"
                className="grid size-12 place-items-center rounded-full border border-line text-ink transition-colors hover:border-primary hover:text-primary-ink disabled:pointer-events-none disabled:opacity-35"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                disabled={scroll.atEnd}
                aria-label="Next recipes"
                aria-controls="featured-rail"
                className="grid size-12 place-items-center rounded-full border border-line text-ink transition-colors hover:border-primary hover:text-primary-ink disabled:pointer-events-none disabled:opacity-35"
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </Reveal>

      {state.status === 'error' ? (
        <div className="mx-auto mt-10 max-w-7xl px-5 sm:px-8">
          <ErrorState message={state.message || 'Featured recipes could not be loaded.'} onRetry={featured.reload} />
        </div>
      ) : (
        <>
          <ul
            id="featured-rail"
            ref={railRef}
            onScroll={updateScroll}
            aria-busy={state.status === 'loading'}
            className="rail-inset mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pt-2 pb-6 scrollbar-none md:gap-10 [&::-webkit-scrollbar]:hidden"
          >
            {state.status === 'loading' ? (
              <RailSkeleton />
            ) : (
              state.items.map((recipe, index) => <RailItem key={recipe.id} recipe={recipe} index={index} />)
            )}
          </ul>
          {state.status === 'ready' && (
            <div className="mx-auto max-w-7xl px-5 sm:px-8" aria-hidden="true">
              <div className="h-0.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full origin-left rounded-full bg-primary transition-transform duration-150"
                  style={{ transform: `scaleX(${Math.max(0.12, scroll.progress)})` }}
                />
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
