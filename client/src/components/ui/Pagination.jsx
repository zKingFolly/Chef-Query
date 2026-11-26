import { ChevronLeft, ChevronRight } from 'lucide-react';

/** 1 … 4 5 6 … 12 */
function pageList(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  return sorted.flatMap((n, index) => (index && n - sorted[index - 1] > 1 ? ['gap-' + n, n] : [n]));
}

const buttonClass =
  'grid h-11 min-w-11 place-items-center rounded-field px-3 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-35';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={`${buttonClass} border border-line text-ink hover:border-ink-3`}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      {pageList(page, totalPages).map((item) =>
        typeof item === 'string' ? (
          <span key={item} className="px-1 text-ink-3" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={`${buttonClass} ${item === page ? 'bg-primary text-on-primary' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={`${buttonClass} border border-line text-ink hover:border-ink-3`}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
