import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FolderHeart, Plus } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import useAsync from '../hooks/useAsync';
import { getCollections } from '../services/collectionService';
import CollectionCover from '../components/collections/CollectionCover';
import CollectionFormSheet from '../components/collections/CollectionFormSheet';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

export default function CollectionsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const collections = useAsync(() => getCollections());
  const [creating, setCreating] = useState(false);

  const created = (collection) => {
    setCreating(false);
    toast(`Created ${collection.name}`);
    navigate(`/collections/${collection.id}`);
  };

  const items = collections.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="label-caps text-lime-ink">Your kitchen</p>
          <h1 className="mt-3 text-5xl leading-[0.95] font-bold sm:text-6xl">Collections</h1>
          <p className="mt-4 max-w-lg text-ink-2">
            Group saved recipes however you think: by occasion, by budget, by who taught you.
          </p>
        </div>
        <Button size="lg" onClick={() => setCreating(true)}>
          <Plus className="size-5" aria-hidden="true" /> New collection
        </Button>
      </header>

      {collections.status === 'error' && (
        <ErrorState className="mt-10" message={collections.error?.message} onRetry={collections.reload} />
      )}

      {collections.status === 'loading' && (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-panel bg-surface" />
          ))}
        </div>
      )}

      {collections.status === 'ready' && items.length === 0 && (
        <div className="mt-10 flex flex-col items-start gap-4 rounded-panel border border-dashed border-line p-8">
          <FolderHeart className="size-8 text-ink-3" strokeWidth={1.6} aria-hidden="true" />
          <h2 className="text-2xl font-bold">No collections yet</h2>
          <p className="max-w-md text-ink-2">
            Start one here, or use <strong className="text-ink">Collection</strong> on any recipe page.
          </p>
          <Button onClick={() => setCreating(true)}>Create your first collection</Button>
        </div>
      )}

      {collections.status === 'ready' && items.length > 0 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((collection) => (
            <li key={collection.id}>
              <Link
                to={`/collections/${collection.id}`}
                className="group flex h-full flex-col rounded-panel border border-line bg-surface p-6 transition-colors hover:border-ink-3"
              >
                <CollectionCover recipes={collection.coverRecipes} />
                <h2 className="mt-5 text-2xl font-bold transition-colors group-hover:text-primary-ink">{collection.name}</h2>
                <p className="mt-1 text-sm font-medium text-ink-3">
                  {collection.recipeCount} {collection.recipeCount === 1 ? 'recipe' : 'recipes'}
                </p>
                {collection.description && <p className="mt-3 line-clamp-2 text-sm text-ink-2">{collection.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <CollectionFormSheet open={creating} onClose={() => setCreating(false)} onSaved={created} />
    </div>
  );
}
