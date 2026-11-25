/**
 * Labelled text input with hint and error wiring.
 * `trailing` renders inside the right edge of the input (e.g. a show-password button).
 */
export default function Field({ id, label, error, hint, trailing, className = '', ...inputProps }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-field border bg-card px-4 text-ink transition-colors placeholder:text-ink-3 hover:border-ink-3 focus:border-primary ${
            trailing ? 'pr-12' : ''
          } ${error ? 'border-danger' : 'border-line'}`}
          {...inputProps}
        />
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-3">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
