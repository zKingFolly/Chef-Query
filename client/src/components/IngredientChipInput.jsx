import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

/**
 * Ingredients as removable chips (Explore filter, What's In My Kitchen?).
 * Enter or comma adds; pasting "rice, onions" adds both; Backspace on an empty field removes
 * the last chip. Duplicates are ignored regardless of case.
 */
export default function IngredientChipInput({ id, label, value, onChange, placeholder = 'Add an ingredient', hint }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const seen = new Set(value.map((item) => item.toLowerCase()));
    const additions = [];
    for (const part of draft.split(',')) {
      const item = part.trim().replace(/\s+/g, ' ');
      if (item && !seen.has(item.toLowerCase())) {
        seen.add(item.toLowerCase());
        additions.push(item);
      }
    }
    if (additions.length) onChange([...value, ...additions]);
    setDraft('');
  };

  const remove = (item) => onChange(value.filter((existing) => existing !== item));

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add();
    } else if (event.key === 'Backspace' && !draft && value.length) {
      remove(value[value.length - 1]);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2 rounded-field border border-line bg-card p-2 transition-colors focus-within:border-primary">
        <AnimatePresence initial={false}>
          {value.map((item) => (
            <motion.span
              key={item}
              layout
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 520, damping: 30 }}
              className="inline-flex items-center gap-1 rounded-lg bg-lime/15 py-1 pr-1 pl-2.5 text-sm font-semibold text-lime-ink"
            >
              {item}
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Remove ${item}`}
                className="grid size-6 place-items-center rounded-md transition-colors hover:bg-lime/20"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={add}
          placeholder={value.length ? 'Add another' : placeholder}
          aria-describedby={hint ? `${id}-hint` : undefined}
          autoComplete="off"
          className="h-9 min-w-28 flex-1 bg-transparent px-1.5 text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          aria-label="Add ingredient"
          className="grid size-9 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-35"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-3">
          {hint}
        </p>
      )}
    </div>
  );
}
