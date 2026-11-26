import { Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { THEMES } from '../lib/themes';

/** Native radio group (arrow keys work), reused by the theme menu and Settings. */
export default function ThemeOptions({ name = 'theme', compact = false, onChange }) {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset>
      <legend className={compact ? 'label-caps mb-2 px-2 text-ink-3' : 'mb-3 text-sm font-medium text-ink'}>Theme</legend>
      <div className="flex flex-col gap-1">
        {THEMES.map((option) => {
          const selected = option.id === theme;
          return (
            <label
              key={option.id}
              className={`flex cursor-pointer items-center gap-3 rounded-field px-2 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-primary ${
                selected ? 'bg-primary/12 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => {
                  setTheme(option.id);
                  onChange?.(option.id);
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="relative size-7 shrink-0 overflow-hidden rounded-full border border-line"
                style={{ background: option.swatch[0] }}
              >
                <span className="absolute right-0 bottom-0 size-3.5 rounded-tl-full" style={{ background: option.swatch[1] }} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{option.label}</span>
                {!compact && <span className="text-xs text-ink-3">{option.description}</span>}
              </span>
              {selected && <Check className="ml-auto size-4 text-primary-ink" aria-hidden="true" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
