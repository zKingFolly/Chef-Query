import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import SearchBar from '../SearchBar';
import { CATEGORIES, getCategoryLabel } from '../../lib/categories';
import { getFeaturedRecipes } from '../../services/recipeService';
import useAsync from '../../hooks/useAsync';
import RecipeImage from '../RecipeImage';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';

const EASE = [0.2, 0.7, 0.2, 1];
const intro = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const rise = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

/** Slow idle bob, so the collage feels alive without demanding attention. */
function Float({ children, delay = 0, distance = 6, duration = 5, className = '' }) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

function DishCollage() {
  const featured = useAsync(() => getFeaturedRecipes({ limit: 4 }));
  const dishes = featured.data ?? [];

  if (featured.status === 'error') {
    return <ErrorState className="mx-auto w-full max-w-136" message="Recipes could not be loaded." onRetry={featured.reload} />;
  }

  return (
    <div className="relative mx-auto w-full max-w-136 pb-14" aria-busy={featured.status === 'loading'}>
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {featured.status === 'loading'
          ? Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-panel border border-line bg-surface p-3.5 shadow-xl shadow-black/20 sm:p-5">
              <div className="aspect-square animate-pulse rounded-card bg-surface-2" />
              <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-surface-2" />
            </div>
          ))
          : dishes.map((recipe, index) => (
            // Tailwind's translate/rotate are separate CSS properties, so Motion's transform stacks on top of them.
            <motion.figure
              key={recipe.id}
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.25 + index * 0.12 }}
              style={{ "--zoom": 1.05 }}
              className={`hover-zoom rounded-panel border border-line bg-surface p-3.5 shadow-xl shadow-black/20 sm:p-5 ${['rotate-[-3deg]', 'translate-y-14 rotate-[2.5deg]', '-translate-y-2 rotate-[1.5deg]', 'translate-y-10 rotate-[-2deg]'][index]}`}
            >
              <Float delay={index * 0.7} duration={5 + index}>
                <RecipeImage recipe={recipe} shape="frame" className="aspect-square" />
              </Float>
              <figcaption className="mt-4">
                <span className="label-caps text-lime-ink">{getCategoryLabel(recipe.category)}</span>
                <Link to={`/recipes/${recipe.slug}`} className="mt-1 block font-display text-lg leading-[1.3] hover:underline sm:text-xl">{recipe.title}</Link>
                <span className="mt-1 hidden text-sm text-ink-3 sm:block">{recipe.description}</span>
              </figcaption>
            </motion.figure>
          ))}
      </div>
    </div>
  );
}

/** One copy of a tape: the list is rendered twice so the -50% scroll loops seamlessly. */
function TapeItems({ copy, front }) {
  return (
    <ul aria-hidden={!front || copy === 1 || undefined} className={`flex shrink-0 items-center ${copy === 1 ? "marquee-dup" : ""}`}>
      {CATEGORIES.map((category) => (
        <li key={category.slug} className="flex items-center">
          {front ? (
            <Link
              to={`/explore?category=${category.slug}`}
              tabIndex={copy === 1 ? -1 : undefined}
              className="rounded-lg px-5 font-display text-xl whitespace-nowrap text-on-primary transition-opacity hover:opacity-70 focus-visible:outline-on-primary sm:text-2xl"
            >
              {category.label}
            </Link>
          ) : (
            <span className="text-outline px-5 font-display text-xl whitespace-nowrap sm:text-2xl">{category.label}</span>
          )}
          <span aria-hidden="true" className={`text-lg ${front ? "text-on-primary/70" : "text-lime"}`}>
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Two crossed "kitchen tapes" of categories scrolling in opposite directions.
 * Front (orange) holds the real links; the back tape is decoration only.
 */
function CategoryTapes() {
  return (
    <section aria-label="Browse by category" className="relative overflow-x-clip py-10 sm:py-14">
      <div aria-hidden="true" className="marquee absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-1 border-y border-line bg-surface-2 py-4">
        <div className="marquee-track reverse flex">
          <TapeItems copy={0} />
          <TapeItems copy={1} />
        </div>
      </div>
      <div className="marquee marquee-front relative -mx-[5%] -rotate-1 overflow-hidden bg-primary py-4 shadow-2xl shadow-black/30">
        <div className="marquee-track flex">
          <TapeItems copy={0} front />
          <TapeItems copy={1} front />
        </div>
      </div>
    </section>
  );
}

export default function LandingHero() {
  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-8 pb-16 sm:px-8 md:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pt-14 lg:pb-20">
        <motion.div variants={intro} initial="hidden" animate="show">
          <motion.p variants={rise} className="label-caps flex items-center gap-2 text-lime-ink">
            <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
            Nigerian food first · every kitchen welcome
          </motion.p>
          <motion.h1 variants={rise} className="mt-5 text-[2.25rem] leading-[1.3] sm:text-6xl xl:text-7xl">
            Discover recipes. <span className="text-primary-ink">Share your taste.</span>
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-xl text-lg text-ink-2">
            Find something to cook by its name, by what&apos;s already in your kitchen, or by what you want to spend.
            Then follow it step by step, and share the dishes you know best.
          </motion.p>

          <motion.div variants={rise}>
            <SearchBar id="hero-search" className="mt-9 max-w-xl" />
          </motion.div>

          <motion.div variants={rise} className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/discover" size="lg">
              Explore recipes
            </Button>
            <Button as={Link} to="/recipes/new" size="lg" variant="secondary">
              Share a recipe
            </Button>
          </motion.div>
        </motion.div>

        <DishCollage />
      </section>

      <CategoryTapes />
    </>
  );
}
