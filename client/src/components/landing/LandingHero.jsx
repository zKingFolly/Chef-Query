import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Timer } from 'lucide-react';
import { CATEGORIES } from '../../lib/categories';
import Button from '../ui/Button';

// CSS-painted plates stand in for photography until real food photos are supplied.
// Colours evoke each dish; flecks are layered radial gradients.
const PLATES = [
  {
    name: 'Jollof rice',
    tag: 'Rice dish',
    note: 'Rice cooked in a smoky tomato and pepper base',
    rim: '#efe6da',
    food: `radial-gradient(circle at 32% 38%, #f4b740 0 3%, transparent 4%),
      radial-gradient(circle at 64% 30%, #6f9a25 0 3%, transparent 4%),
      radial-gradient(circle at 55% 66%, #f4b740 0 2.5%, transparent 3.5%),
      radial-gradient(circle at 30% 64%, #6f9a25 0 2.5%, transparent 3.5%),
      radial-gradient(circle at 40% 35%, #ef6a2c, #c23e12 58%, #842707 100%)`,
    className: 'rotate-[-3deg]',
  },
  {
    name: 'Egusi soup',
    tag: 'Soups & stews',
    note: 'Ground melon seeds with leafy greens',
    rim: '#2a221d',
    food: `radial-gradient(circle at 30% 40%, #3f6e1b 0 5%, transparent 6%),
      radial-gradient(circle at 66% 56%, #3f6e1b 0 6%, transparent 7%),
      radial-gradient(circle at 50% 28%, #b53a16 0 3%, transparent 4%),
      radial-gradient(circle at 45% 45%, #e3c35a, #c99a2a 60%, #8d6414 100%)`,
    className: 'translate-y-14 rotate-[2.5deg]',
  },
  {
    name: 'Efo riro',
    tag: 'Soups & stews',
    note: 'Rich spinach stew, Yoruba style',
    rim: '#efe6da',
    food: `radial-gradient(circle at 36% 34%, #d4471b 0 4%, transparent 5%),
      radial-gradient(circle at 62% 62%, #d4471b 0 3%, transparent 4%),
      radial-gradient(circle at 58% 36%, #8bb53a 0 4%, transparent 5%),
      radial-gradient(circle at 42% 42%, #4d7f26, #2e561a 60%, #1a3510 100%)`,
    className: '-translate-y-2 rotate-[1.5deg]',
  },
  {
    name: 'Moi moi',
    tag: 'Beans & legumes',
    note: 'Steamed pudding of blended beans and peppers',
    rim: '#3c6a26',
    food: `radial-gradient(circle at 44% 40%, #f6b27a 0 10%, transparent 30%),
      radial-gradient(circle at 46% 46%, #ea8a4e, #d26a31 62%, #a44c1e 100%)`,
    className: 'translate-y-10 rotate-[-2deg]',
  },
];

function Plate({ rim, food }) {
  return (
    <div
      className="aspect-square rounded-full p-[9%] shadow-[inset_0_-6px_14px_rgba(0,0,0,0.25)]"
      style={{ background: rim }}
    >
      <div className="size-full rounded-full shadow-[inset_0_4px_12px_rgba(0,0,0,0.35)]" style={{ background: food }} />
    </div>
  );
}

function DishCollage() {
  return (
    <div className="relative mx-auto w-full max-w-136 pb-14" aria-hidden="true">
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {PLATES.map((plate) => (
          <figure
            key={plate.name}
            className={`rounded-panel border border-line bg-surface p-3.5 shadow-xl shadow-black/20 sm:p-5 ${plate.className}`}
          >
            <Plate rim={plate.rim} food={plate.food} />
            <figcaption className="mt-4">
              <span className="label-caps text-lime-ink">{plate.tag}</span>
              <span className="mt-1 block font-display text-lg leading-tight font-bold sm:text-xl">{plate.name}</span>
              <span className="mt-1 hidden text-sm text-ink-3 sm:block">{plate.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Floating hints of the features behind the dishes */}
      <div className="absolute top-[38%] -left-4 hidden rounded-field border border-line bg-surface-2 px-3.5 py-2.5 shadow-lg shadow-black/25 lg:block xl:-left-10">
        <span className="label-caps text-ink-3">In your kitchen</span>
        <span className="mt-1.5 flex gap-1.5">
          {['rice', 'tomatoes', 'tatashe'].map((item) => (
            <span key={item} className="rounded-lg bg-lime/15 px-2 py-0.5 text-xs font-semibold text-lime-ink">
              {item}
            </span>
          ))}
        </span>
      </div>
      <div className="absolute -right-2 bottom-6 hidden items-center gap-2.5 rounded-field bg-primary px-3.5 py-2.5 text-on-primary shadow-lg shadow-black/25 lg:flex xl:-right-8">
        <Timer className="size-4" />
        <span className="text-sm font-semibold">Step 3 · simmer 15 min</span>
      </div>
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
                    className="rounded-lg px-5 font-display text-2xl font-semibold whitespace-nowrap text-ink-2 transition-colors hover:text-primary-ink sm:text-3xl"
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
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-8 pb-16 sm:px-8 md:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pt-14 lg:pb-20">
        <div>
          <p className="label-caps flex items-center gap-2 text-lime-ink">
            <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
            Nigerian food first · every kitchen welcome
          </p>
          <h1 className="mt-5 text-[3.25rem] leading-[0.92] font-bold sm:text-7xl xl:text-[5.5rem]">
            Discover recipes. <span className="text-primary-ink">Share your taste.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-2">
            Find something to cook by its name, by what&apos;s already in your kitchen, or by what you want to spend.
            Then follow it step by step, and share the dishes you know best.
          </p>

          <form
            role="search"
            onSubmit={handleSearch}
            className="mt-9 flex max-w-xl items-center gap-2 rounded-[1.125rem] border border-line bg-card p-2 transition-colors focus-within:border-primary"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search recipes
            </label>
            <Search className="ml-2 size-5 shrink-0 text-ink-3" aria-hidden="true" />
            <input
              id="hero-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “egusi”, “plantain” or “beans”"
              className="h-11 min-w-0 flex-1 bg-transparent px-1 text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
            />
            <Button type="submit">Search</Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/discover" size="lg">
              Explore recipes
            </Button>
            <Button as={Link} to="/recipes/new" size="lg" variant="secondary">
              Share a recipe
            </Button>
          </div>
        </div>

        <DishCollage />
      </section>

      <CategoryStrip />
    </>
  );
}
