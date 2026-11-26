import { Link, useSearchParams } from 'react-router-dom';
import { Lock, Pencil, Plus, SquarePlus } from 'lucide-react';
import useAsync from '../../hooks/useAsync';
import { getMyRecipes } from '../../services/myRecipeService';
import RecipeCard, { RecipeCardSkeleton } from '../../components/RecipeCard';
import CardAction from '../../components/ui/CardAction';
import OptionGroup from '../../components/ui/OptionGroup';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ui/ErrorState';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

function StatusBadge({ status }) {
  return status === 'draft' ? (
    <span className="inline-flex items-center gap-1 rounded-lg bg-surface/90 px-2 py-1 text-xs font-semibold text-ink-2 backdrop-blur-sm">
      <Lock className="size-3" aria-hidden="true" /> Draft
    </span>
  ) : (
    <span className="rounded-lg bg-lime/90 px-2 py-1 text-xs font-semibold text-[#141a04]">Published</span>
  );
}

export default function MyRecipesTab() {
  const [params, setParams] = useSearchParams();
  const status = FILTERS.some((filter) => filter.value === params.get('status')) ? params.get('status') : '';
  const recipes = useAsync(() => getMyRecipes({ status: status || undefined }), [status]);
  const items = recipes.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <OptionGroup
          legend="Show"
          name="my-recipes-status"
          options={FILTERS}
          value={status}
          onChange={(value) => setParams(value ? { status: value } : {})}
        />
        <Button as={Link} to="/recipes/new">
          <Plus className="size-4" aria-hidden="true" /> New recipe
        </Button>
      </div>

      {recipes.status === 'error' && <ErrorState className="mt-6" message={recipes.error?.message} onRetry={recipes.reload} />}

      {recipes.status === 'loading' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <RecipeCardSkeleton key={index} />
          ))}
        </div>
      )}

      {recipes.status === 'ready' && items.length === 0 && (
        <div className="mt-6 flex flex-col items-start gap-4 rounded-panel border border-dashed border-line p-8">
          <SquarePlus className="size-8 text-ink-3" strokeWidth={1.6} aria-hidden="true" />
          <h2 className="text-2xl font-bold">
            {status === 'draft' ? 'No drafts' : status === 'published' ? 'Nothing published yet' : "You haven't shared a recipe yet"}
          </h2>
          <p className="max-w-md text-ink-2">Every family has a recipe worth writing down. Start with a draft; only you can see it.</p>
          <Button as={Link} to="/recipes/new">
            Share a recipe
          </Button>
        </div>
      )}

      {recipes.status === 'ready' && items.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((recipe) => (
            <li key={recipe.id} className="flex">
              <RecipeCard
                recipe={recipe}
                badge={<StatusBadge status={recipe.status} />}
                action={
                  <CardAction as={Link} to={`/recipes/${recipe.slug}/edit`} label={`Edit ${recipe.title}`}>
                    <Pencil className="size-4" aria-hidden="true" />
                  </CardAction>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
