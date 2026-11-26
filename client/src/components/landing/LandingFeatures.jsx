import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  Pause,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Wallet,
  X,
} from 'lucide-react';
import Reveal from '../Reveal';

/* ---------- Illustrations (decorative UI sketches, hidden from assistive tech) ---------- */

function SearchVisual() {
  const filters = ['Soups & Stews', 'Under 45 min', 'Easy'];
  const results = [
    { name: 'Egusi soup', meta: 'Soups & stews · Medium' },
    { name: 'Ofe akwu', meta: 'Soups & stews · Medium' },
    { name: 'Okra soup', meta: 'Soups & stews · Easy' },
  ];
  return (
    <div aria-hidden="true" className="rounded-panel border border-line bg-surface p-5 sm:p-7">
      <div className="flex items-center gap-2 rounded-field border border-line bg-card p-2">
        <Search className="ml-2 size-4.5 text-ink-3" />
        <span className="flex-1 text-ink">palm oil</span>
        <span className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary">Search</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SlidersHorizontal className="size-4 text-ink-3" />
        {filters.map((filter) => (
          <span key={filter} className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink-2">
            {filter}
          </span>
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-3">Sorted by most popular</p>
      <ul className="mt-2">
        {results.map((recipe) => (
          <li key={recipe.name} className="flex items-baseline justify-between gap-4 border-t border-dashed border-line py-3.5">
            <span className="font-display text-lg font-bold">{recipe.name}</span>
            <span className="text-sm text-ink-3">{recipe.meta}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KitchenVisual() {
  const chips = ['Rice', 'Tomatoes', 'Tatashe', 'Onions', 'Chicken stock'];
  const results = [
    { name: 'Jollof rice', uses: 5, missing: ['Thyme', 'Curry powder', 'Bay leaves'] },
    { name: 'Tomato stew', uses: 3, missing: ['Palm oil', 'Locust beans'] },
  ];
  return (
    <div aria-hidden="true" className="rounded-panel border border-line bg-surface p-5 sm:p-7">
      <p className="label-caps text-ink-3">I have</p>
      <div className="mt-3 flex flex-wrap gap-2 rounded-field border border-line bg-card p-3">
        {chips.map((chip) => (
          <span key={chip} className="inline-flex items-center gap-1.5 rounded-lg bg-lime/15 px-2.5 py-1 text-sm font-semibold text-lime-ink">
            {chip} <X className="size-3.5" />
          </span>
        ))}
        <span className="px-1 py-1 text-sm text-ink-3">Add an ingredient…</span>
      </div>
      <ul className="mt-5">
        {results.map((recipe) => (
          <li key={recipe.name} className="border-t border-dashed border-line py-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-display text-lg font-bold">{recipe.name}</span>
              <span className="text-sm font-semibold text-lime-ink">Uses {recipe.uses} of yours</span>
            </div>
            <p className="mt-1 text-sm text-ink-3">
              <span className="text-ink-2">Missing:</span> {recipe.missing.join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BudgetVisual() {
  const presets = ['Under ₦1,000', '₦2,000', '₦5,000', '₦10,000'];
  return (
    <div aria-hidden="true" className="rounded-panel border border-line bg-surface p-5 sm:p-7">
      <p className="label-caps text-ink-3">My budget</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((preset, index) => (
          <span
            key={preset}
            className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${
              index === 1 ? 'border-primary bg-primary/12 text-primary-ink' : 'border-line text-ink-2'
            }`}
          >
            {preset}
          </span>
        ))}
      </div>
      <div className="mt-5 grid gap-3">
        <div className="rounded-card border border-line bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold">Ewa agoyin</span>
            <span className="label-caps text-lime-ink">Estimate</span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            {['Total for 4', 'Per serving'].map((label) => (
              <div key={label}>
                <dt className="text-ink-3">{label}</dt>
                <dd className="mt-1.5 h-3 w-20 rounded bg-surface-2" />
              </div>
            ))}
          </dl>
          <p className="mt-4 border-t border-dashed border-line pt-3 text-xs text-ink-3">Prices last updated · date and source shown</p>
        </div>
        <div className="rounded-card border border-dashed border-line p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold">Banga soup</span>
            <span className="text-xs font-semibold text-ink-3">Estimate unavailable</span>
          </div>
          <p className="mt-2 text-sm text-ink-3">No reliable prices yet, so no number is shown.</p>
        </div>
      </div>
    </div>
  );
}

function CookingVisual() {
  return (
    <div aria-hidden="true" className="rounded-panel border border-line bg-surface p-5 sm:p-7">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-ink-2">Jollof rice</span>
        <X className="size-4 text-ink-3" />
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-surface-2">
        <div className="h-full w-[37%] rounded-full bg-primary" />
      </div>
      <p className="label-caps mt-5 text-lime-ink">Step 3 of 8</p>
      <p className="mt-2 font-display text-2xl leading-[1.3] font-semibold">
        Fry the tomato and pepper base until it darkens and the oil rises to the top.
      </p>
      <div className="mt-5 flex items-center justify-between rounded-card border border-line bg-card p-4">
        <span>
          <span className="label-caps block text-ink-3">Timer</span>
          <span className="font-display text-3xl font-bold tabular-nums">12:48</span>
        </span>
        <span className="flex gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-on-primary">
            <Pause className="size-4" />
          </span>
          <span className="grid size-9 place-items-center rounded-xl border border-line text-ink-2">
            <RotateCcw className="size-4" />
          </span>
        </span>
      </div>
      <div className="mt-4 flex gap-2">
        <span className="grid h-11 flex-1 place-items-center rounded-field border border-line text-ink-2">
          <ChevronLeft className="size-5" />
        </span>
        <span className="flex h-11 flex-2 items-center justify-center gap-1 rounded-field bg-primary font-semibold text-on-primary">
          Next <ChevronRight className="size-4" />
        </span>
      </div>
    </div>
  );
}

/* ---------- Content ---------- */

const FEATURES = [
  {
    id: 'search',
    icon: Search,
    label: 'Search recipes',
    summary: 'By dish, ingredient, cuisine or category',
    body: 'Type a dish, an ingredient, a cuisine or a category. Narrow it down by cooking time, difficulty and ingredients, then sort by most popular or newest.',
    to: '/explore',
    cta: 'Search recipes',
    Visual: SearchVisual,
  },
  {
    id: 'kitchen',
    icon: CookingPot,
    label: "What's In My Kitchen?",
    summary: 'Start from what you already have',
    body: "Add the ingredients you have as quick chips. Recipes come back ranked by how many of them they use, and anything you're missing is always listed.",
    to: '/kitchen',
    cta: 'Check my kitchen',
    Visual: KitchenVisual,
  },
  {
    id: 'budget',
    icon: Wallet,
    label: 'Cook on a budget',
    summary: 'Meals that fit what you want to spend',
    body: "Pick a naira budget and how many people you're feeding. Every cost is labelled as an estimate with its date and source. Without reliable prices, we say so instead of guessing.",
    to: '/budget',
    cta: 'Set a budget',
    Visual: BudgetVisual,
  },
  {
    id: 'cooking',
    icon: ChefHat,
    label: 'Cooking Mode',
    summary: 'Big steps, free hands',
    body: 'When it is time to cook, the page clears away: one step at a time in large type, an ingredient checklist, and a timer whenever a step needs one.',
    to: '/discover',
    cta: 'Find something to cook',
    Visual: CookingVisual,
  },
];

export default function LandingFeatures() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const active = FEATURES[activeIndex];

  // Roving focus between tabs with arrow keys (WAI-ARIA tabs pattern, automatic activation).
  const handleKeyDown = (event) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (event.key in keys) next = (activeIndex + keys[event.key] + FEATURES.length) % FEATURES.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = FEATURES.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
      <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="label-caps text-lime-ink">Four ways in</p>
          <h2 id="features-title" className="mt-4 max-w-2xl text-4xl leading-[1.3] font-bold sm:text-5xl">
            You don&apos;t need to know the name of the dish.
          </h2>
        </div>
        <p className="max-w-sm text-ink-2">Start from what you have, what you can spend, or a half-remembered ingredient.</p>
      </Reveal>

      <Reveal delay={80} className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div
          role="tablist"
          aria-label="Chef Query features"
          aria-orientation="vertical"
          onKeyDown={handleKeyDown}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-dashed lg:border-line lg:px-0 lg:pb-0"
        >
          {FEATURES.map(({ id, icon: Icon, label, summary }, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={id}
                ref={(element) => (tabRefs.current[index] = element)}
                type="button"
                role="tab"
                id={`feature-tab-${id}`}
                aria-selected={selected}
                aria-controls="feature-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                className={`group relative flex shrink-0 items-center gap-3 rounded-field border px-4 py-3 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-dashed lg:border-line lg:py-5 lg:pr-2 lg:pl-5 ${
                  selected ? 'border-transparent' : 'border-line hover:border-ink-3'
                }`}
              >
                {/* Phones: a tinted pill. Desktop: an orange bar. Either way it glides to the chosen tab. */}
                {selected && (
                  <motion.span
                    layoutId="feature-tab-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-field border border-primary bg-primary/10 lg:inset-y-4 lg:right-auto lg:left-0 lg:w-1 lg:rounded-full lg:border-0 lg:bg-primary"
                  />
                )}
                <Icon
                  className={`relative size-5 shrink-0 transition-colors lg:size-6 ${selected ? 'text-primary-ink' : 'text-ink-3 group-hover:text-ink'}`}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <span className="relative">
                  <span
                    className={`block font-display whitespace-nowrap transition-colors lg:text-2xl ${
                      selected ? 'text-ink' : 'text-ink-2 group-hover:text-ink'
                    }`}
                  >
                    {label}
                  </span>
                  <span className="mt-0.5 hidden text-sm text-ink-3 lg:block">{summary}</span>
                </span>
                <ArrowRight
                  className={`relative ml-auto hidden size-5 text-primary-ink transition-[opacity,translate] duration-300 lg:block ${
                    selected ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div id="feature-panel" role="tabpanel" aria-labelledby={`feature-tab-${active.id}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.2, 0.7, 0.2, 1] } }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }}
              className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-start lg:grid-cols-1 xl:grid-cols-[0.9fr_1.1fr]"
            >
              <div>
                <p className="text-lg text-ink-2">{active.body}</p>
                <Link
                  to={active.to}
                  className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary-ink underline-offset-4 hover:underline"
                >
                  {active.cta} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <p className="mt-6 hidden items-center gap-2 text-sm text-ink-3 xl:flex">
                  <Check className="size-4 text-lime-ink" aria-hidden="true" /> No account needed to try it
                </p>
              </div>
              <div className="hover-zoom rounded-panel" style={{ "--zoom": 1.03 }}>
                <active.Visual />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
