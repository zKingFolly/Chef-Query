import { useState } from 'react';
import { FolderHeart, Minus, Plus, Replace } from 'lucide-react';
import { formatAmount } from '../../lib/scaling';
import { pickPalette } from '../../lib/plateArt';
import PlateArt from '../PlateArt';
import ThemeOptions from '../ThemeOptions';
import Reveal from '../Reveal';

const BASE_SERVINGS = 4;
const DEMO_INGREDIENTS = [
  { name: 'Long-grain parboiled rice', quantity: 3, unit: 'cup' },
  { name: 'Tomato and pepper base', quantity: 2, unit: 'cup' },
  { name: 'Chicken stock', quantity: 2.5, unit: 'cup' },
  { name: 'Vegetable oil', quantity: 1 / 3, unit: 'cup' },
  { name: 'Bay leaves', quantity: 2, unit: 'leaf' },
  { name: 'Salt', quantity: null, unit: 'to-taste' },
];

function ScalingTile() {
  const [servings, setServings] = useState(BASE_SERVINGS);
  const change = (delta) => setServings((value) => Math.min(12, Math.max(1, value + delta)));

  return (
    <div className="hover-zoom flex h-full flex-col rounded-panel border border-line bg-surface p-6 sm:p-8">
      <p className="label-caps text-lime-ink">Serving scaling · try it</p>
      <h3 className="mt-3 text-3xl font-bold">Cooking for two, or for twelve?</h3>
      <p className="mt-3 text-ink-2">Change the servings and every quantity follows. Amounts like “to taste” stay as written.</p>

      <div className="mt-7 flex items-center justify-between gap-4 rounded-card bg-card p-3">
        <span className="pl-2 text-sm font-medium text-ink-2" id="demo-servings-label">
          Jollof rice serves
        </span>
        <div className="flex items-center gap-2" role="group" aria-labelledby="demo-servings-label">
          <button
            type="button"
            onClick={() => change(-1)}
            disabled={servings <= 1}
            aria-label="Fewer servings"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-primary disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <output aria-live="polite" className="w-14 text-center font-display text-2xl font-bold tabular-nums">
            {servings}
          </output>
          <button
            type="button"
            onClick={() => change(1)}
            disabled={servings >= 12}
            aria-label="More servings"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-primary disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="mt-5 flex-1">
        {DEMO_INGREDIENTS.map((item) => {
          return (
            <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-dashed border-line py-3 last:border-0">
              <span className="text-ink">{item.name}</span>
              <span className="shrink-0 font-semibold text-ink-2 tabular-nums">
                {formatAmount(item, servings / BASE_SERVINGS)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SubstitutionsTile() {
  return (
    <div className="hover-zoom h-full rounded-panel border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-2.5">
        <Replace className="size-5 text-lime-ink" aria-hidden="true" />
        <p className="label-caps text-lime-ink">Substitutions</p>
      </div>
      <h3 className="mt-3 text-3xl font-bold">No scotch bonnet? There&apos;s a note for that.</h3>
      <div className="mt-6 rounded-card bg-card p-4">
        <p className="font-semibold">Scotch bonnet (ata rodo)</p>
        <ul className="mt-2 text-sm">
          <li className="flex justify-between gap-4 border-b border-dashed border-line py-2.5">
            <span className="text-ink">Habanero</span>
            <span className="text-right text-ink-3">Similar heat, a little less fruity</span>
          </li>
          <li className="flex justify-between gap-4 py-2.5">
            <span className="text-ink">Dried chilli flakes</span>
            <span className="text-right text-ink-3">Use less and add early</span>
          </li>
        </ul>
      </div>
      <p className="mt-4 text-sm text-ink-3">
        Alternatives come from the recipe&apos;s creator. They&apos;re suggestions, not guaranteed swaps.
      </p>
    </div>
  );
}

function CollectionsTile() {
  const collections = [
    { name: 'Sunday soups', recipes: ['Egusi soup', 'Okra soup', 'Efo riro'] },
    { name: 'Exam-week meals', recipes: ['Yam porridge', 'Eba'] },
    { name: "From Mum's kitchen", recipes: ['Ofada stew', 'Moi moi'] },
  ];
  return (
    <div className="hover-zoom h-full rounded-panel border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-2.5">
        <FolderHeart className="size-5 text-lime-ink" aria-hidden="true" />
        <p className="label-caps text-lime-ink">Collections</p>
      </div>
      <h3 className="mt-3 text-3xl font-bold">Save recipes the way you think.</h3>
      <ul className="mt-5" aria-label="Example collections">
        {collections.map((collection, index) => (
          <li key={collection.name} className="flex items-center gap-4 border-b border-dashed border-line py-3.5 last:border-0">
            <div className="flex shrink-0 gap-1" aria-hidden="true">
              {collection.recipes.slice(0, 3).map((title) => (
                <PlateArt key={title} palette={pickPalette({ title })} seed={index} className="w-8" />
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{collection.name}</p>
              <p className="truncate text-sm text-ink-3">{collection.recipes.join(', ')}</p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-ink-2 tabular-nums">{collection.recipes.length}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-3">
        A recipe can sit in several collections. Deleting a collection never deletes the recipes in it.
      </p>
    </div>
  );
}

function ThemesTile() {
  return (
    <div className="hover-zoom grid gap-8 rounded-panel border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_minmax(0,18rem)] md:items-center" style={{ "--zoom": 1.01 }}>
      <div>
        <p className="label-caps text-lime-ink">Themes · try it</p>
        <h3 className="mt-3 text-3xl font-bold">Dark or light, your kitchen.</h3>
        <p className="mt-3 max-w-md text-ink-2">
          Warm dark by default, or a soft light theme for bright kitchens. Chef Query remembers your choice.
        </p>
      </div>
      <ThemeOptions name="landing-theme" />
    </div>
  );
}

export default function LandingBento() {
  return (
    <section aria-labelledby="bento-title" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 md:pb-24">
      <Reveal className="max-w-2xl">
        <p className="label-caps text-lime-ink">The small things</p>
        <h2 id="bento-title" className="mt-4 text-4xl leading-[1.3] font-bold">
          Details that make a recipe easier to follow.
        </h2>
      </Reveal>
      <div className="mt-10 grid gap-4 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-5">
        <Reveal className="lg:row-span-2">
          <ScalingTile />
        </Reveal>
        <Reveal delay={80}>
          <SubstitutionsTile />
        </Reveal>
        <Reveal delay={160}>
          <CollectionsTile />
        </Reveal>
        <Reveal delay={80} className="lg:col-span-2">
          <ThemesTile />
        </Reveal>
      </div>
    </section>
  );
}
