/**
 * Labelled input / textarea / select with hint and error wiring.
 * `as="textarea"` or `as="select"` (pass <option>s as children).
 * `trailing` renders inside the right edge (e.g. a show-password button).
 * `labelClassName` lets dense rows visually hide labels while keeping them for screen readers.
 */
export default function Field({
  id,
  label,
  error,
  hint,
  trailing,
  as: Control = 'input',
  labelClassName = '',
  className = '',
  children,
  ...controlProps
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const sizing = Control === 'textarea' ? 'min-h-28 py-3 leading-relaxed' : 'h-12';

  return (
    <div className={className}>
      <label htmlFor={id} className={`mb-2 block text-sm font-medium text-ink ${labelClassName}`}>
        {label}
      </label>
      <div className="relative">
        <Control
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-field border bg-card px-4 text-ink transition-colors placeholder:text-ink-3 hover:border-ink-3 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 ${sizing} ${
            Control === 'select' ? 'cursor-pointer' : ''
          } ${trailing ? 'pr-12' : ''} ${error ? 'border-danger' : 'border-line'}`}
          {...controlProps}
        >
          {children}
        </Control>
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
