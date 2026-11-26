/** Round icon button laid over a card image (remove from favourites, edit, ...). Pass `as={Link}` for links. */
export default function CardAction({ as: Component = 'button', label, children, className = '', ...props }) {
  return (
    <Component
      aria-label={label}
      title={label}
      {...(Component === 'button' ? { type: 'button' } : {})}
      className={`grid size-10 place-items-center rounded-full border border-line bg-surface/90 text-ink shadow-lg shadow-black/20 backdrop-blur-sm transition-colors hover:border-primary hover:text-primary-ink disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
