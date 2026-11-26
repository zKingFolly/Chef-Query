import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChefHat, Clock, Gauge, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getFeaturedRecipes } from '../../services/recipeService';
import { getCategoryLabel } from '../../lib/categories';
import { formatDifficulty, formatDuration } from '../../lib/format';
import useAsync from '../../hooks/useAsync';
import Avatar from '../Avatar';
import RecipeImage from '../RecipeImage';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Reveal from '../Reveal';

const pad = (n) => String(n).padStart(2, '0');
const EASE = [0.2, 0.7, 0.2, 1];

// Slides travel in the direction the cook navigated (custom = +1 next, -1 previous).
const slide = {
  enter: (direction) => ({ opacity: 0, x: direction * 56 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
  exit: (direction) => ({ opacity: 0, x: direction * -56, transition: { duration: 0.25, ease: 'easeIn' } }),
};

/** One featured recipe, large. */
function Spotlight({ recipe, index, total, direction }) {
  return (
    <motion.div
      custom={direction}
      variants={slide}
      initial="enter"
      animate="center"
      exit="exit"
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${recipe.title}`}
      className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-10"
    >
      <motion.div
        initial={{ rotate: -14 * direction, scale: 0.96 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div className="hover-zoom rounded-card" style={{ "--zoom": 1.03 }}>
          <RecipeImage recipe={recipe} shape="frame" className="aspect-4/3 md:aspect-square" />
        </div>
      </motion.div>
      <div className="md:pr-4">
        <p className="label-caps flex items-center gap-2 text-lime-ink">
          <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
          {getCategoryLabel(recipe.category)}
        </p>
        <h3 className="mt-3 text-4xl leading-[1.3] font-bold">{recipe.title}</h3>
        <p className="mt-4 text-lg text-ink-2">{recipe.description}</p>

        <dl className="mt-6 grid grid-cols-3 border-y border-dashed border-line py-4 text-sm">
          {[
            [Clock, 'Time', formatDuration(recipe.totalTime)],
            [Gauge, 'Difficulty', formatDifficulty(recipe.difficulty)],
            [Users, 'Serves', recipe.servings],
          ].map(([Icon, label, value]) => (
            <div key={label}>
              <dt className="flex items-center gap-1.5 text-ink-3">
                <Icon className="size-3.5" aria-hidden="true" /> {label}
              </dt>
              <dd className="mt-1 font-display text-lg font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex items-center gap-3 text-sm">
          <Avatar user={recipe.author} size="size-8" />
          <span className="text-ink-2">
            by <span className="font-semibold text-ink">{recipe.author.fullName}</span>
          </span>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button as={Link} to={`/recipes/${recipe.slug}`} size="lg">
            View recipe
          </Button>
          <Button as={Link} to={`/recipes/${recipe.slug}/cook`} size="lg" variant="secondary">
            <ChefHat className="size-5" aria-hidden="true" /> Start cooking
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function SpotlightSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-center md:gap-10" aria-hidden="true">
      <div className="aspect-4/3 animate-pulse rounded-card bg-surface-2 md:aspect-square" />
      <div>
        <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
        <div className="mt-4 h-12 w-3/4 animate-pulse rounded bg-surface-2" />
        <div className="mt-5 h-4 w-full animate-pulse rounded bg-surface-2" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="mt-8 h-13 w-64 animate-pulse rounded-field bg-surface-2" />
      </div>
    </div>
  );
}

export default function LandingFeaturedRecipes() {
  const featured = useAsync(() => getFeaturedRecipes({ limit: 8 }));
  const items = featured.data ?? [];
  const [{ active, direction }, setSlide] = useState({ active: 0, direction: 1 });
  const thumbRefs = useRef([]);
  const stripRef = useRef(null);
  const total = items.length;

  // Keep the active thumbnail visible where the strip scrolls sideways (phones). Only the strip
  // scrolls horizontally; the page itself never jumps.
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[active];
    if (!strip || !thumb || strip.scrollWidth <= strip.clientWidth) return;
    const left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  }, [active]);

  const go = (step) => setSlide({ active: (active + step + total) % total, direction: step });
  const show = (index) => index !== active && setSlide({ active: index, direction: index > active ? 1 : -1 });

  // Spec: hide the section when there are no recipes.
  if (featured.status === 'ready' && total === 0) return null;

  return (
    <section aria-labelledby="featured-title" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 md:pb-24">
      <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="label-caps text-lime-ink">Featured recipes</p>
          <h2 id="featured-title" className="mt-4 max-w-xl text-4xl leading-[1.3] font-bold sm:text-5xl">
            Straight from our cooks&apos; kitchens.
          </h2>
        </div>
        <Link to="/explore" className="inline-flex items-center gap-1.5 font-semibold text-primary-ink underline-offset-4 hover:underline">
          See all recipes <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Reveal>

      {featured.status === 'error' ? (
        <ErrorState className="mt-10" message={featured.error?.message || 'Featured recipes could not be loaded.'} onRetry={featured.reload} />
      ) : (
        <Reveal delay={80} className="mt-10">
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured recipes"
            className="rounded-panel border border-line bg-surface p-4 sm:p-6 lg:p-8"
          >
            {featured.status === 'loading' ? (
              <SpotlightSkeleton />
            ) : (
              <>
                <div aria-live="polite" className="overflow-hidden">
                  <AnimatePresence mode="wait" initial={false} custom={direction}>
                    <Spotlight key={items[active].id} recipe={items[active]} index={active} total={total} direction={direction} />
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-dashed border-line pt-5">
                  <p className="font-display text-lg tabular-nums" aria-hidden="true">
                    {pad(active + 1)} <span className="text-ink-3">/ {pad(total)}</span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous recipe"
                      className="grid size-12 place-items-center rounded-full border border-line text-ink transition-colors hover:border-primary hover:text-primary-ink"
                    >
                      <ArrowLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next recipe"
                      className="grid size-12 place-items-center rounded-full bg-primary text-on-primary transition-colors hover:bg-primary-hover"
                    >
                      <ArrowRight className="size-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {featured.status === 'ready' && (
            <ul ref={stripRef} className="relative -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 scrollbar-none sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-8 lg:px-0" aria-label="Choose a featured recipe">
              {items.map((recipe, index) => {
                const selected = index === active;
                return (
                  <li key={recipe.id} className="shrink-0 lg:shrink">
                    <button
                      ref={(element) => (thumbRefs.current[index] = element)}
                      type="button"
                      onClick={() => show(index)}
                      aria-current={selected ? 'true' : undefined}
                      aria-label={`Show ${recipe.title}`}
                      style={{ "--zoom": 1.06 }}
                      className="hover-zoom group flex w-32 flex-col items-center gap-2 rounded-card border border-line bg-surface p-3 text-center lg:w-full"
                    >
                      {/* The highlight glides from thumbnail to thumbnail */}
                      {selected && (
                        <motion.span
                          layoutId="featured-thumb-highlight"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute -inset-px rounded-card border-2 border-primary bg-primary/10"
                          aria-hidden="true"
                        />
                      )}
                      <RecipeImage recipe={recipe} className="relative w-14 transition-transform duration-500 group-hover:rotate-12" />
                      <span className={`relative line-clamp-2 text-xs leading-tight font-semibold ${selected ? 'text-ink' : 'text-ink-2'}`}>
                        {recipe.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      )}
    </section>
  );
}
