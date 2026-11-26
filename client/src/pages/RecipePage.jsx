import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChefHat, FolderPlus, Heart, Lock, Pencil, Printer, Share2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useFavourite from '../hooks/useFavourite';
import useRecipe from '../hooks/useRecipe';
import { recordRecipeView } from '../services/historyService';
import { deleteRecipe } from '../services/myRecipeService';
import ConfirmDialog from '../components/ConfirmDialog';
import AddToCollectionDialog from '../components/collections/AddToCollectionDialog';
import { getCategoryLabel } from '../lib/categories';
import { formatDifficulty, formatDuration, formatShortDate } from '../lib/format';
import SearchBar from '../components/SearchBar';
import RecipeImage from '../components/RecipeImage';
import Avatar from '../components/Avatar';
import AuthPromptDialog from '../components/AuthPromptDialog';
import IngredientsCard from '../components/recipe/IngredientsCard';
import InstructionsCard from '../components/recipe/InstructionsCard';
import RecipeNotFound from '../components/recipe/RecipeNotFound';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

const TAG_LABELS = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'gluten-free': 'Gluten-free',
  dairy: 'Dairy',
  eggs: 'Eggs',
  fish: 'Fish',
  shellfish: 'Shellfish (incl. crayfish)',
  peanuts: 'Peanuts',
  gluten: 'Gluten',
};
const tagLabel = (tag) => TAG_LABELS[tag] ?? tag;

function Badge({ children }) {
  return <span className="rounded-full border border-line px-3 py-1 text-sm font-medium text-ink-2">{children}</span>;
}

function OwnerActions({ recipe }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteRecipe(recipe.id);
      toast('Recipe deleted');
      navigate('/discover', { replace: true });
    } catch (error) {
      setDeleting(false);
      toast(error.message || 'Could not delete the recipe. Try again.', { tone: 'error' });
    }
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-line pt-4 text-sm print:hidden">
      <span className="mr-1 text-ink-3">Your recipe:</span>
      <Link
        to={`/recipes/${recipe.slug}/edit`}
        className="inline-flex h-10 items-center gap-1.5 rounded-field px-3 font-semibold text-ink transition-colors hover:bg-surface-2"
      >
        <Pencil className="size-4" aria-hidden="true" /> Edit
      </Link>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="inline-flex h-10 items-center gap-1.5 rounded-field px-3 font-semibold text-danger transition-colors hover:bg-danger/10"
      >
        <Trash2 className="size-4" aria-hidden="true" /> Delete
      </button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={remove}
        busy={deleting}
        title="Delete this recipe?"
        message={`“${recipe.title}” will be removed for everyone, including from people's favourites. This cannot be undone.`}
        confirmLabel="Delete recipe"
      />
    </div>
  );
}

function RecipeActions({ recipe, cookHref }) {
  const favourite = useFavourite(recipe.id);
  const toast = useToast();
  const { user } = useAuth();
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [collectionPrompt, setCollectionPrompt] = useState(false);
  const canSave = recipe.status === 'published';

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: recipe.title, text: recipe.description, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch (error) {
      if (error?.name !== 'AbortError') toast('Could not share this link. Copy it from the address bar.', { tone: 'error' });
    }
  };

  const iconButton =
    'inline-flex h-13 items-center justify-center gap-2 rounded-field border border-line px-4 font-semibold text-ink transition-colors hover:border-ink-3';

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2.5 print:hidden">
      <Button as={Link} to={cookHref} size="lg">
        <ChefHat className="size-5" aria-hidden="true" /> Start cooking
      </Button>
      {canSave && (
        <button
          type="button"
          onClick={favourite.toggle}
          disabled={favourite.busy}
          aria-pressed={favourite.saved}
          className={`${iconButton} ${favourite.saved ? 'border-primary/60 bg-primary/10 text-primary-ink' : ''}`}
        >
          {/* Re-keyed on change so the heart pops each time it is saved */}
          <motion.span
            key={favourite.saved ? 'saved' : 'unsaved'}
            initial={favourite.saved ? { scale: 0.4 } : false}
            animate={{ scale: [null, 1.25, 1] }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="inline-flex"
          >
            <Heart className={`size-5 ${favourite.saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </motion.span>
          {favourite.saved ? 'Saved' : 'Save'}
        </button>
      )}
      {canSave && (
        <button
          type="button"
          onClick={() => (user ? setCollectionsOpen(true) : setCollectionPrompt(true))}
          className={iconButton}
          aria-label="Add to collection"
        >
          <FolderPlus className="size-5" aria-hidden="true" />
          <span className="hidden sm:inline">Collection</span>
        </button>
      )}
      <button type="button" onClick={share} className={iconButton} aria-label="Share recipe">
        <Share2 className="size-5" aria-hidden="true" />
        <span className="hidden sm:inline">Share</span>
      </button>
      <button type="button" onClick={() => window.print()} className={iconButton} aria-label="Print recipe">
        <Printer className="size-5" aria-hidden="true" />
        <span className="hidden sm:inline">Print</span>
      </button>

      <AuthPromptDialog
        open={favourite.promptOpen}
        onClose={favourite.closePrompt}
        title="Sign in to save recipes"
        message={`Create an account or sign in to save ${recipe.title} to your Favourites. You'll come straight back here, and it will be saved for you.`}
      />
      <AuthPromptDialog
        open={collectionPrompt}
        onClose={() => setCollectionPrompt(false)}
        title="Sign in to use collections"
        message="Collections let you group saved recipes however you like, for example Sunday soups or exam-week meals. Sign in or create an account to start one; you'll come straight back here."
      />
      {user && (
        <AddToCollectionDialog
          open={collectionsOpen}
          onClose={() => setCollectionsOpen(false)}
          recipe={recipe}
          onAdded={favourite.markSaved}
        />
      )}
    </div>
  );
}

function RecipeView({ recipe }) {
  const { user } = useAuth();
  const isOwner = Boolean(user && recipe.author.id === user.id);
  const [servings, setServings] = useState(recipe.servings);
  const cookHref = `/recipes/${recipe.slug}/cook${servings !== recipe.servings ? `?servings=${servings}` : ''}`;
  const allergens = recipe.allergens ?? [];

  return (
    <article className="mx-auto max-w-7xl px-5 pt-6 pb-12 sm:px-8 md:pt-8 lg:px-12">
      <SearchBar id="recipe-search" className="max-w-xl print:hidden" />

      {recipe.status === 'draft' && (
        <p className="mt-6 flex items-center gap-2.5 rounded-field border border-dashed border-line px-4 py-3 text-sm text-ink-2">
          <Lock className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
          This is a draft. Only you can see it until you publish it.
        </p>
      )}

      <header className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14">
        <RecipeImage recipe={recipe} shape="frame" className="aspect-4/3 lg:order-2 lg:aspect-square print:hidden" />
        <div className="lg:order-1">
          {recipe.category && (
            <Link
              to={`/explore?category=${recipe.category}`}
              className="label-caps inline-flex items-center gap-2 text-lime-ink hover:underline"
            >
              <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              {getCategoryLabel(recipe.category)}
            </Link>
          )}
          <h1 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">{recipe.title}</h1>
          <p className="mt-5 max-w-xl text-lg text-ink-2">{recipe.description}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {recipe.cuisine && <Badge>{recipe.cuisine}</Badge>}
            {recipe.totalTime > 0 && <Badge>{formatDuration(recipe.totalTime)} total</Badge>}
            {recipe.difficulty && <Badge>{formatDifficulty(recipe.difficulty)}</Badge>}
            <Badge>Serves {recipe.servings}</Badge>
          </div>

          <dl className="mt-6 grid max-w-md grid-cols-3 border-y border-dashed border-line py-4 text-sm">
            {[
              ['Prep', recipe.prepTime],
              ['Cook', recipe.cookTime],
              ['Total', recipe.totalTime],
            ].map(([label, minutes]) => (
              <div key={label}>
                <dt className="text-ink-3">{label}</dt>
                <dd className="mt-0.5 font-display text-lg font-bold">{formatDuration(minutes)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-center gap-3">
            <Avatar user={recipe.author} />
            <p className="text-sm">
              <span className="font-semibold text-ink">by {recipe.author.fullName}</span>
              <span className="block text-ink-3">
                {recipe.author.username && `@${recipe.author.username} · `}Added {formatShortDate(recipe.createdAt)}
              </span>
            </p>
          </div>

          <RecipeActions recipe={recipe} cookHref={cookHref} />
          {isOwner && <OwnerActions recipe={recipe} />}
        </div>
      </header>

      <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-8 print:block">
        <div className="lg:sticky lg:top-8 print:mb-8">
          <IngredientsCard recipe={recipe} servings={servings} onServingsChange={setServings} />
        </div>
        <InstructionsCard recipe={recipe} cookHref={cookHref} />
      </div>

      {(recipe.tips.length > 0 || recipe.notes || allergens.length > 0 || recipe.dietary.length > 0) && (
        <div className="mt-12 grid gap-10 border-t border-dashed border-line pt-10 md:grid-cols-2">
          {(recipe.tips.length > 0 || recipe.notes) && (
            <section aria-labelledby="tips-title">
              <h2 id="tips-title" className="text-2xl font-bold">
                Tips from the cook
              </h2>
              <ul className="mt-4">
                {recipe.tips.map((tip) => (
                  <li key={tip} className="border-b border-dashed border-line py-3 text-ink-2 last:border-0">
                    {tip}
                  </li>
                ))}
              </ul>
              {recipe.notes && <p className="mt-3 text-ink-2">{recipe.notes}</p>}
            </section>
          )}
          {(allergens.length > 0 || recipe.dietary.length > 0) && (
            <section aria-labelledby="diet-title">
              <h2 id="diet-title" className="text-2xl font-bold">
                Dietary information
              </h2>
              {recipe.dietary.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {recipe.dietary.map((tag) => (
                    <span key={tag} className="rounded-lg bg-lime/12 px-2.5 py-1 text-sm font-semibold text-lime-ink">
                      {tagLabel(tag)}
                    </span>
                  ))}
                </div>
              )}
              {allergens.length > 0 && (
                <p className="mt-4 text-ink-2">
                  <span className="font-semibold text-ink">Contains: </span>
                  {allergens.map(tagLabel).join(', ')}
                </p>
              )}
              <p className="mt-3 text-sm text-ink-3">
                Provided by the recipe&apos;s creator. Check the labels on your own ingredients.
              </p>
            </section>
          )}
        </div>
      )}
    </article>
  );
}

function RecipeSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 sm:px-8 md:pt-8 lg:px-12" role="status" aria-live="polite">
      <span className="sr-only">Loading recipe</span>
      <div className="h-15 max-w-xl animate-pulse rounded-[1.125rem] bg-surface-2" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14" aria-hidden="true">
        <div className="aspect-4/3 animate-pulse rounded-card bg-surface-2 lg:order-2 lg:aspect-square" />
        <div className="lg:order-1">
          <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
          <div className="mt-4 h-14 w-3/4 animate-pulse rounded bg-surface-2" />
          <div className="mt-5 h-4 w-full animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-surface-2" />
          <div className="mt-8 h-13 w-60 animate-pulse rounded-field bg-surface-2" />
        </div>
      </div>
    </div>
  );
}

export default function RecipePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const recipe = useRecipe(slug);
  const recipeId = recipe.data?.id;

  useEffect(() => {
    if (recipeId && user) recordRecipeView(recipeId).catch(() => {});
  }, [recipeId, user]);

  useEffect(() => {
    if (recipe.data) document.title = `${recipe.data.title} · Chef Query`;
    return () => {
      document.title = 'Chef Query — Discover recipes. Share your taste.';
    };
  }, [recipe.data]);

  if (recipe.status === 'loading') return <RecipeSkeleton />;
  if (recipe.status === 'error') {
    if (recipe.error?.status === 404) return <RecipeNotFound message={recipe.error.message} />;
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <ErrorState message={recipe.error?.message} onRetry={recipe.reload} />
      </div>
    );
  }
  return <RecipeView key={recipe.data.id} recipe={recipe.data} />;
}
