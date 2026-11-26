import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LIST_ITEM } from '../../lib/motion';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';
import { clearHistory, getHistory, removeHistoryEntry } from '../../services/historyService';
import { formatRelativeTime } from '../../lib/format';
import RecipeImage from '../../components/RecipeImage';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorState from '../../components/ui/ErrorState';

function SectionHeader({ id, title, count, onClear }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 id={id} className="text-2xl font-bold">
        {title}
      </h2>
      {count > 0 && (
        <button type="button" onClick={onClear} className="text-sm font-semibold text-primary-ink hover:underline">
          Clear all
        </button>
      )}
    </div>
  );
}

function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}

export default function HistoryTab() {
  const toast = useToast();
  const history = useAsync(() => getHistory());
  const [hidden, setHidden] = useState(() => new Set());
  const [clearing, setClearing] = useState(null); // 'view' | 'search' | null
  const [busy, setBusy] = useState(false);

  const removeOne = async (id) => {
    setHidden((current) => new Set(current).add(id));
    try {
      await removeHistoryEntry(id);
    } catch (error) {
      setHidden((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      toast(error.message || 'Could not remove it. Try again.', { tone: 'error' });
    }
  };

  const clearAll = async () => {
    setBusy(true);
    try {
      await clearHistory(clearing);
      toast(clearing === 'view' ? 'Recently viewed cleared' : 'Search history cleared');
      setClearing(null);
      history.reload();
    } catch (error) {
      toast(error.message || 'Could not clear history. Try again.', { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (history.status === 'error') return <ErrorState message={history.error?.message} onRetry={history.reload} />;
  if (history.status === 'loading') {
    return (
      <div className="grid gap-10 md:grid-cols-2" aria-hidden="true">
        {[0, 1].map((column) => (
          <div key={column} className="flex flex-col gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-card bg-surface" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  const views = history.data.views.filter((entry) => !hidden.has(entry.id));
  const searches = history.data.searches.filter((entry) => !hidden.has(entry.id));

  return (
    <div>
      <p className="mb-8 text-sm text-ink-3">Only you can see your history. It is kept while you are signed in.</p>
      <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="views-title">
          <SectionHeader id="views-title" title="Recently viewed" count={views.length} onClear={() => setClearing('view')} />
          {views.length === 0 ? (
            <p className="mt-4 text-ink-2">
              Recipes you open will appear here. <Link to="/discover" className="font-semibold text-primary-ink hover:underline">Find one to cook</Link>.
            </p>
          ) : (
            <ul className="mt-4">
              <AnimatePresence initial={false}>
              {views.map(({ id, at, recipe }) => (
                <motion.li key={id} {...LIST_ITEM} className="flex items-center gap-3 border-b border-dashed border-line py-3 last:border-0">
                  <Link to={`/recipes/${recipe.slug}`} className="group flex min-w-0 flex-1 items-center gap-4 rounded-card">
                    <RecipeImage recipe={recipe} className="w-12 shrink-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-display text-lg font-bold transition-colors group-hover:text-primary-ink">
                        {recipe.title}
                      </span>
                      <time dateTime={at} className="block text-sm text-ink-3">
                        Viewed {formatRelativeTime(at)}
                      </time>
                    </span>
                  </Link>
                  <RemoveButton label={`Remove ${recipe.title} from history`} onClick={() => removeOne(id)} />
                </motion.li>
              ))}
              </AnimatePresence>
            </ul>
          )}
        </section>

        <section aria-labelledby="searches-title">
          <SectionHeader id="searches-title" title="Recent searches" count={searches.length} onClear={() => setClearing('search')} />
          {searches.length === 0 ? (
            <p className="mt-4 text-ink-2">Searches you make in Explore will appear here.</p>
          ) : (
            <ul className="mt-4">
              <AnimatePresence initial={false}>
              {searches.map(({ id, at, query }) => (
                <motion.li key={id} {...LIST_ITEM} className="flex items-center gap-3 border-b border-dashed border-line py-2 last:border-0">
                  <Link to={`/explore?q=${encodeURIComponent(query)}`} className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1.5">
                    <Search className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                    <span className="truncate font-medium text-ink group-hover:text-primary-ink">{query}</span>
                    <time dateTime={at} className="ml-auto shrink-0 text-xs text-ink-3">
                      {formatRelativeTime(at)}
                    </time>
                  </Link>
                  <RemoveButton label={`Remove search “${query}”`} onClick={() => removeOne(id)} />
                </motion.li>
              ))}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(clearing)}
        onClose={() => setClearing(null)}
        onConfirm={clearAll}
        busy={busy}
        title={clearing === 'view' ? 'Clear recently viewed?' : 'Clear search history?'}
        message="This removes it from your history. Recipes and favourites are not affected."
        confirmLabel="Clear"
      />
    </div>
  );
}
