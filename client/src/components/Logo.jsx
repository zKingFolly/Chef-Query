// Mark: a magnifier whose handle doubles as a spoon handle — "query" + "chef".
export default function Logo({ showWordmark = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="10" fill="var(--cq-primary)" />
        <circle cx="15" cy="15" r="7" fill="none" stroke="var(--cq-on-primary)" strokeWidth="3" />
        <path d="M19.5 19.5l5 5" stroke="var(--cq-on-primary)" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
      {showWordmark ? (
        <span className="font-display text-lg leading-none font-bold tracking-[-0.04em]">
          Chef <span className="text-primary-ink">Query</span>
        </span>
      ) : (
        <span className="sr-only">Chef Query</span>
      )}
    </span>
  );
}
