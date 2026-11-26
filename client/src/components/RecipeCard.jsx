import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { getCategoryLabel } from '../lib/categories';
import { formatDifficulty, formatDuration } from '../lib/format';
import RecipeImage from './RecipeImage';

/**
 * Grid card for a RecipeSummary. The title link is stretched over the card, so the
 * whole card is clickable while there is still only one link per card for keyboard
 * and screen-reader users. `headingLevel` keeps the page outline correct.
 */
export default function RecipeCard({ recipe, headingLevel: Heading = 'h3', href, badge, action }) {
  return (
    <article className="group relative flex flex-col rounded-panel border border-line bg-surface p-2.5 transition-colors duration-200 hover:border-ink-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-primary">
      <div className="relative">
        <RecipeImage recipe={recipe} shape="frame" className="aspect-4/3" />
        {badge && <div className="absolute top-3 left-3">{badge}</div>}
        {/* Above the stretched link so it stays clickable on its own */}
        {action && <div className="absolute top-2.5 right-2.5 z-10">{action}</div>}
      </div>
      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2">
        {recipe.category && <p className="label-caps text-lime-ink">{getCategoryLabel(recipe.category)}</p>}
        <Heading className="mt-1.5 text-xl leading-tight font-bold">
          <Link
            to={href ?? `/recipes/${recipe.slug}`}
            className="transition-colors outline-none group-hover:text-primary-ink after:absolute after:inset-0 after:rounded-panel"
          >
            {recipe.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-2 text-sm text-ink-2">{recipe.description}</p>
        <p className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-4 text-sm text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDuration(recipe.totalTime)}
          </span>
          {recipe.difficulty && (
            <>
              <span aria-hidden="true">·</span>
              <span>{formatDifficulty(recipe.difficulty)}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="truncate">by {recipe.author.fullName}</span>
        </p>
      </div>
    </article>
  );
}

export function RecipeCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-panel border border-line bg-surface p-2.5">
      <div className="aspect-4/3 animate-pulse rounded-card bg-surface-2" />
      <div className="px-2.5 pt-4 pb-2">
        <div className="h-3 w-20 animate-pulse rounded bg-surface-2" />
        <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-surface-2" />
        <div className="mt-3 h-3 w-full animate-pulse rounded bg-surface-2" />
        <div className="mt-6 h-3 w-1/2 animate-pulse rounded bg-surface-2" />
      </div>
    </div>
  );
}
