/** Small centred spinner for content areas (route loading, auth check). */
export default function InlineLoader({ label = 'Loading', className = 'min-h-[50vh]' }) {
  return (
    <div className={`grid place-items-center ${className}`} role="status" aria-live="polite">
      <span className="size-8 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
