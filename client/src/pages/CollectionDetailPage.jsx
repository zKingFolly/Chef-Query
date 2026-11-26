import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LIST_ITEM } from '../lib/motion';
import { useToast } from '../context/ToastContext';
import useAsync from '../hooks/useAsync';
import { deleteCollection, getCollection, removeRecipeFromCollection } from '../services/collectionService';
import RecipeCard, { RecipeCardSkeleton } from '../components/RecipeCard';
import CollectionFormSheet from '../components/collections/CollectionFormSheet';
import ConfirmDialog from '../components/ConfirmDialog';
import CardAction from '../components/ui/CardAction';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

function CollectionNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center px-5 py-14 text-center">
      <h1 className="text-4xl font-bold">Collection not found</h1>
      <p className="mt-3 text-ink-2">It may have been deleted.</p>
      <Button as={Link} to="/collections" className="mt-6">
        All collections
      </Button>
    </div>
  );
}

export default function CollectionDetailPage() {
  const { collectionId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const collection = useAsync(() => getCollection(collectionId), [collectionId]);
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [alsoUnfavourite, setAlsoUnfavourite] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [removed, setRemoved] = useState(() => new Set());

  if (collection.status === 'error') {
    if (collection.error?.status === 404) return <CollectionNotFound />;
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <ErrorState message={collection.error?.message} onRetry={collection.reload} />
      </div>
    );
  }

  const data = collection.data;
  const recipes = (data?.recipes ?? []).filter((recipe) => !removed.has(recipe.id));

  const removeRecipe = async (recipe) => {
    setRemoved((current) => new Set(current).add(recipe.id));
    try {
      await removeRecipeFromCollection(data.id, recipe.id);
      toast(`Removed ${recipe.title} from ${data.name}`);
    } catch (error) {
      setRemoved((current) => {
        const next = new Set(current);
        next.delete(recipe.id);
        return next;
      });
      toast(error.message || 'Could not remove it. Try again.', { tone: 'error' });
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCollection(data.id, { alsoRemoveFavourites: alsoUnfavourite });
      toast(`Deleted ${data.name}`);
      navigate('/collections', { replace: true });
    } catch (error) {
      setDeleting(false);
      toast(error.message || 'Could not delete the collection. Try again.', { tone: 'error' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <Link to="/collections" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> All collections
      </Link>

      {collection.status === 'loading' ? (
        <div aria-hidden="true">
          <div className="mt-6 h-14 w-1/2 animate-pulse rounded bg-surface-2" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <RecipeCardSkeleton key={index} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <header className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="label-caps text-lime-ink">
                Collection · {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
              </p>
              <h1 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">{data.name}</h1>
              {data.description && <p className="mt-4 text-lg text-ink-2">{data.description}</p>}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="size-4" aria-hidden="true" /> Edit
              </Button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-field px-4 font-semibold text-danger transition-colors hover:bg-danger/10"
              >
                <Trash2 className="size-4" aria-hidden="true" /> Delete
              </button>
            </div>
          </header>

          {recipes.length === 0 ? (
            <div className="mt-10 rounded-panel border border-dashed border-line p-8">
              <h2 className="text-2xl font-bold">This collection is empty</h2>
              <p className="mt-2 max-w-md text-ink-2">
                Open any recipe and press <strong className="text-ink">Collection</strong> to add it here.
              </p>
              <Button as={Link} to="/explore" className="mt-5">
                Browse recipes
              </Button>
            </div>
          ) : (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence initial={false}>
              {recipes.map((recipe) => (
                <motion.li key={recipe.id} {...LIST_ITEM} className="flex">
                  <RecipeCard
                    recipe={recipe}
                    action={
                      <CardAction label={`Remove ${recipe.title} from ${data.name}`} onClick={() => removeRecipe(recipe)}>
                        <X className="size-4.5" aria-hidden="true" />
                      </CardAction>
                    }
                  />
                </motion.li>
              ))}
              </AnimatePresence>
            </ul>
          )}

          <CollectionFormSheet
            open={editing}
            onClose={() => setEditing(false)}
            collection={data}
            onSaved={() => {
              setEditing(false);
              toast('Collection updated');
              collection.reload();
            }}
          />
          <ConfirmDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={confirmDelete}
            busy={deleting}
            title={`Delete ${data.name}?`}
            message="The collection is removed. The recipes themselves are not deleted, and they stay in your Favourites."
            confirmLabel="Delete collection"
          >
            {recipes.length > 0 && (
              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-field border border-line p-3 text-sm">
                <input
                  type="checkbox"
                  checked={alsoUnfavourite}
                  onChange={(event) => setAlsoUnfavourite(event.target.checked)}
                  className="mt-0.5 size-4.5 accent-primary"
                />
                <span>
                  <span className="font-medium text-ink">Also remove these {recipes.length} recipes from my Favourites</span>
                  <span className="block text-ink-3">Leave this unticked to keep them saved.</span>
                </span>
              </label>
            )}
          </ConfirmDialog>
        </>
      )}
    </div>
  );
}
