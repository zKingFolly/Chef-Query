import { useEffect, useState } from 'react';
import { Check, FolderPlus, LoaderCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  addRecipeToCollection,
  createCollection,
  getCollectionIdsForRecipe as getCollectionIds,
  getCollections,
  removeRecipeFromCollection,
} from '../../services/collectionService';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Sheet from '../ui/Sheet';

/**
 * Tick collections to add or remove this recipe (each change saves immediately).
 * Adding also saves the recipe to Favourites; `onAdded` lets the page update its Save button.
 */
export default function AddToCollectionDialog({ open, onClose, recipe, onAdded }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Add to collection"
      footer={
        <Button className="w-full" onClick={onClose}>
          Done
        </Button>
      }
    >
      {open && <Picker recipe={recipe} onAdded={onAdded} />}
    </Sheet>
  );
}

function Picker({ recipe, onAdded }) {
  const toast = useToast();
  const [state, setState] = useState({ status: 'loading', collections: [], memberIds: new Set(), error: null });
  const [busyId, setBusyId] = useState(null);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getCollections(), getCollectionIds(recipe.id)])
      .then(([collections, ids]) => active && setState({ status: 'ready', collections, memberIds: new Set(ids), error: null }))
      .catch((error) => active && setState((current) => ({ ...current, status: 'error', error })));
    return () => {
      active = false;
    };
  }, [recipe.id, attempt]);

  const setMember = (id, isMember) =>
    setState((current) => {
      const memberIds = new Set(current.memberIds);
      if (isMember) memberIds.add(id);
      else memberIds.delete(id);
      return { ...current, memberIds };
    });

  const toggle = async (collection) => {
    const isMember = state.memberIds.has(collection.id);
    setBusyId(collection.id);
    setMember(collection.id, !isMember);
    try {
      if (isMember) {
        await removeRecipeFromCollection(collection.id, recipe.id);
        toast(`Removed from ${collection.name}`);
      } else {
        await addRecipeToCollection(collection.id, recipe.id);
        onAdded?.();
        toast(`Added to ${collection.name}`);
      }
    } catch (error) {
      setMember(collection.id, isMember);
      toast(error.message || 'Could not update the collection. Try again.', { tone: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const create = async (event) => {
    event.preventDefault();
    if (!newName.trim()) {
      setCreateError('Give the collection a name.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const collection = await createCollection({ name: newName, description: '' });
      await addRecipeToCollection(collection.id, recipe.id);
      onAdded?.();
      setState((current) => ({
        ...current,
        collections: [collection, ...current.collections],
        memberIds: new Set(current.memberIds).add(collection.id),
      }));
      setNewName('');
      toast(`Added to ${collection.name}`);
    } catch (error) {
      setCreateError(error.fields?.name || error.message || 'Could not create the collection.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-3">
        Choose where <span className="font-semibold text-ink-2">{recipe.title}</span> belongs. Adding it to a collection also
        saves it to your Favourites.
      </p>

      {state.status === 'loading' && (
        <div className="flex items-center gap-2 text-sm text-ink-3" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading your collections…
        </div>
      )}
      {state.status === 'error' && <ErrorState message={state.error?.message} onRetry={() => setAttempt((n) => n + 1)} />}

      {state.status === 'ready' && state.collections.length > 0 && (
        <fieldset>
          <legend className="sr-only">Your collections</legend>
          <ul className="flex flex-col gap-1">
            {state.collections.map((collection) => {
              const checked = state.memberIds.has(collection.id);
              return (
                <li key={collection.id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-field px-2 py-2.5 transition-colors hover:bg-surface-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={busyId === collection.id}
                      onChange={() => toggle(collection)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`grid size-6 shrink-0 place-items-center rounded-lg border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                        checked ? 'border-primary bg-primary text-on-primary' : 'border-line'
                      }`}
                    >
                      {checked && <Check className="size-4" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ink">{collection.name}</span>
                      <span className="block text-xs text-ink-3">
                        {collection.recipeCount} {collection.recipeCount === 1 ? 'recipe' : 'recipes'}
                      </span>
                    </span>
                    {busyId === collection.id && <LoaderCircle className="size-4 animate-spin text-ink-3" aria-hidden="true" />}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      {state.status === 'ready' && (
        <form onSubmit={create} noValidate className="border-t border-dashed border-line pt-5">
          <label htmlFor="new-collection-name" className="mb-2 block text-sm font-medium text-ink">
            {state.collections.length ? 'Or start a new collection' : 'Start your first collection'}
          </label>
          <div className="flex gap-2">
            <input
              id="new-collection-name"
              value={newName}
              onChange={(event) => {
                setNewName(event.target.value);
                if (createError) setCreateError('');
              }}
              maxLength={60}
              placeholder="e.g. Sunday soups"
              aria-invalid={createError ? true : undefined}
              aria-describedby={createError ? 'new-collection-error' : undefined}
              className={`h-11 min-w-0 flex-1 rounded-field border bg-card px-4 text-ink placeholder:text-ink-3 focus:border-primary ${
                createError ? 'border-danger' : 'border-line'
              }`}
            />
            <Button type="submit" variant="secondary" loading={creating}>
              <FolderPlus className="size-4" aria-hidden="true" /> Create
            </Button>
          </div>
          {createError && (
            <p id="new-collection-error" className="mt-1.5 text-sm text-danger">
              {createError}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
