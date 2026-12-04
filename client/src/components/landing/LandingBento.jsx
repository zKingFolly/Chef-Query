import { useState } from 'react';
import { FolderHeart, Minus, Plus, Replace } from 'lucide-react';
import { formatAmount } from '../../lib/scaling';
import { getCategoryLabel } from '../../lib/categories';
import { getFeaturedRecipes, getRecipeBySlug } from '../../services/recipeService';
import useAsync from '../../hooks/useAsync';
import RecipeImage from '../RecipeImage';
import ThemeOptions from '../ThemeOptions';
import Reveal from '../Reveal';

function ScalingTile({ recipe }) {
  const [servings, setServings] = useState(null);
  const baseServings = recipe?.servings || 4;
  const currentServings = servings ?? baseServings;
  const change = (delta) => setServings((value) => Math.min(12, Math.max(1, (value ?? baseServings) + delta)));

  return (
    <div className="hover-zoom flex h-full flex-col rounded-panel border border-line bg-surface p-6 sm:p-8">
      <p className="label-caps text-lime-ink">Serving scaling · try it</p>
      <h3 className="mt-3 text-3xl font-bold">Cooking for two, or for twelve?</h3>
      <p className="mt-3 text-ink-2">Change the servings and every quantity follows. Amounts like “to taste” stay as written.</p>

      <div className="mt-7 flex items-center justify-between gap-4 rounded-card bg-card p-3">
        <span className="pl-2 text-sm font-medium text-ink-2" id="demo-servings-label">
          {recipe ? `${recipe.title} serves` : 'Featured recipe'}
        </span>
        <div className="flex items-center gap-2" role="group" aria-labelledby="demo-servings-label">
          <button
            type="button"
            onClick={() => change(-1)}
            disabled={currentServings <= 1}
            aria-label="Fewer servings"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-primary disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <output aria-live="polite" className="w-14 text-center font-display text-2xl font-bold tabular-nums">
            {currentServings}
          </output>
          <button
            type="button"
            onClick={() => change(1)}
            disabled={currentServings >= 12}
            aria-label="More servings"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-primary disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="mt-5 flex-1">
        {recipe ? recipe.ingredients.slice(0, 6).map((item) => {
          return (
            <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-dashed border-line py-3 last:border-0">
              <span className="text-ink">{item.name}</span>
              <span className="shrink-0 font-semibold text-ink-2 tabular-nums">
                {formatAmount(item, currentServings / baseServings)}
              </span>
            </li>
          );
        }) : <li className="py-3 text-sm text-ink-3">Recipe details will appear when the server is available.</li>}
      </ul>
    </div>
  );
}

function SubstitutionsTile({ recipe }) {
  const substitutions = (recipe?.substitutions ?? []).slice(0, 2);
  return (
    <div className="hover-zoom h-full rounded-panel border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-2.5">
        <Replace className="size-5 text-lime-ink" aria-hidden="true" />
        <p className="label-caps text-lime-ink">Substitutions</p>
      </div>
      <h3 className="mt-3 text-3xl font-bold">Swaps from {recipe?.title ?? 'a featured recipe'}.</h3>
      <div className="mt-6 rounded-card bg-card p-4">
        {!recipe ? <p className="text-sm text-ink-3">Recipe details will appear when the server is available.</p>
          : substitutions.length ? substitutions.map((swap, index) => {
          const ingredient = recipe.ingredients.find((item) => item.id === swap.ingredientId);
          return (
            <div key={swap.id} className={`py-2.5 text-sm ${index < substitutions.length - 1 ? 'border-b border-dashed border-line' : ''}`}>
              <p className="font-semibold">{ingredient?.name ?? 'Ingredient'} → {swap.alternative}</p>
              {swap.note && <p className="mt-1 text-ink-3">{swap.note}</p>}
            </div>
          );
        }) : <p className="text-sm text-ink-3">No substitutions have been added to this recipe yet.</p>}
      </div>
      <p className="mt-4 text-sm text-ink-3">
        Alternatives come from the recipe&apos;s creator. They&apos;re suggestions, not guaranteed swaps.
      </p>
    </div>
  );
}

function CollectionsTile({ recipes }) {
  return (
    <div className="hover-zoom h-full rounded-panel border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-2.5">
        <FolderHeart className="size-5 text-lime-ink" aria-hidden="true" />
        <p className="label-caps text-lime-ink">Collections</p>
      </div>
      <h3 className="mt-3 text-3xl font-bold">Save recipes the way you think.</h3>
      <ul className="mt-5" aria-label="Featured recipes you could collect">
        {recipes.map((recipe) => (
          <li key={recipe.id} className="flex items-center gap-4 border-b border-dashed border-line py-3.5 last:border-0">
            <RecipeImage recipe={recipe} className="size-9 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{recipe.title}</p>
              <p className="truncate text-sm text-ink-3">{getCategoryLabel(recipe.category)}</p>
            </div>
          </li>
        ))}
        {!recipes.length && <li className="py-3 text-sm text-ink-3">Featured recipes will appear when the server is available.</li>}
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
  const content = useAsync(async () => {
    const recipes = await getFeaturedRecipes({ limit: 3 });
    const detail = recipes[0] ? await getRecipeBySlug(recipes[0].slug) : null;
    return { recipes, detail };
  });
  const recipes = content.data?.recipes ?? [];
  const detail = content.data?.detail ?? null;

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
          <ScalingTile recipe={detail} />
        </Reveal>
        <Reveal delay={80}>
          <SubstitutionsTile recipe={detail} />
        </Reveal>
        <Reveal delay={160}>
          <CollectionsTile recipes={recipes} />
        </Reveal>
        <Reveal delay={80} className="lg:col-span-2">
          <ThemesTile />
        </Reveal>
      </div>
    </section>
  );
}
