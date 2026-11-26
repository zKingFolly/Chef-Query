import { Link } from 'react-router-dom';
import { Timer } from 'lucide-react';
import { motion } from 'motion/react';
import SearchBar from '../SearchBar';
import { CATEGORIES } from '../../lib/categories';
import { PALETTES } from '../../lib/plateArt';
import PlateArt from '../PlateArt';
import Button from '../ui/Button';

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

// Painted plates stand in for photography until real food photos are supplied (lib/plateArt).
const PLATES = [
  { name: 'Jollof rice', tag: 'Rice dish', note: 'Rice cooked in a smoky tomato and pepper base', palette: 'jollof', className: 'rotate-[-3deg]' },
  { name: 'Egusi soup', tag: 'Soups & stews', note: 'Ground melon seeds with leafy greens', palette: 'egusi', className: 'translate-y-14 rotate-[2.5deg]' },
  { name: 'Efo riro', tag: 'Soups & stews', note: 'Rich spinach stew, Yoruba style', palette: 'greens', className: '-translate-y-2 rotate-[1.5deg]' },
  { name: 'Moi moi', tag: 'Beans & legumes', note: 'Steamed pudding of blended beans and peppers', palette: 'moimoi', className: 'translate-y-10 rotate-[-2deg]' },
];

function DishCollage() {
  return (
    <div className="relative mx-auto w-full max-w-136 pb-14" aria-hidden="true">
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {PLATES.map((plate, index) => (
          // Tailwind's translate/rotate are separate CSS properties, so Motion's transform stacks on top of them.
          <motion.figure
            key={plate.name}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.25 + index * 0.12 }}
            style={{ "--zoom": 1.05 }}
            className={`hover-zoom rounded-panel border border-line bg-surface p-3.5 shadow-xl shadow-black/20 sm:p-5 ${plate.className}`}
          >
            <Float delay={index * 0.7} duration={5 + index}>
              <PlateArt palette={PALETTES[plate.palette]} seed={index} />
            </Float>
            <figcaption className="mt-4">
              <span className="label-caps text-lime-ink">{plate.tag}</span>
              <span className="mt-1 block font-display text-lg leading-[1.3] sm:text-xl">{plate.name}</span>
              <span className="mt-1 hidden text-sm text-ink-3 sm:block">{plate.note}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      {/* Floating hints of the features behind the dishes */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.9 }}
        className="absolute top-[38%] -left-4 hidden lg:block xl:-left-10"
      >
        <Float distance={8} duration={6} delay={0.4} className="rounded-field border border-line bg-surface-2 px-3.5 py-2.5 shadow-lg shadow-black/25">
          <span className="label-caps text-ink-3">In your kitchen</span>
          <span className="mt-1.5 flex gap-1.5">
            {['rice', 'tomatoes', 'tatashe'].map((item) => (
              <span key={item} className="rounded-lg bg-lime/15 px-2 py-0.5 text-xs font-semibold text-lime-ink">
                {item}
              </span>
            ))}
          </span>
        </Float>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 1.05 }}
        className="absolute -right-2 bottom-6 hidden lg:block xl:-right-8"
      >
        <Float distance={7} duration={5.5} delay={1.2} className="flex items-center gap-2.5 rounded-field bg-primary px-3.5 py-2.5 text-on-primary shadow-lg shadow-black/25">
          <Timer className="size-4" />
          <span className="text-sm font-semibold">Step 3 · simmer 15 min</span>
        </Float>
      </motion.div>
    </div>
  );
}

function CategoryStrip() {
  return (
    <section aria-label="Browse by category" className="border-y border-line bg-surface/50">
      <div className="marquee overflow-hidden py-5">
        <div className="marquee-track flex">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 || undefined}
              className={`flex shrink-0 items-center ${copy === 1 ? 'marquee-dup' : ''}`}
            >
              {CATEGORIES.map((category) => (
                <li key={category.slug} className="flex items-center">
                  <Link
                    to={`/explore?category=${category.slug}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="rounded-lg px-5 font-display text-xl whitespace-nowrap text-ink-2 transition-colors hover:text-primary-ink sm:text-2xl"
                  >
                    {category.label}
                  </Link>
                  <span aria-hidden="true" className="text-lg text-lime">
                    ✦
                  </span>
                </li>
              ))}
            </ul>
          ))}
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

      <CategoryStrip />
    </>
  );
}
