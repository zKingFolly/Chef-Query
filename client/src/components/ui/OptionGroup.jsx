/** Single-choice group rendered as toggle tiles over native radios (arrow keys work). */
export default function OptionGroup({ legend, name, options, value, onChange, className = '' }) {
  return (
    <fieldset className={className}>
      <legend className="label-caps mb-3 text-ink-3">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={option.value || 'any'}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                selected ? 'border-primary bg-primary/12 text-primary-ink' : 'border-line text-ink-2 hover:border-ink-3 hover:text-ink'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
