import Logo from './Logo';

export default function FullPageLoader({ label = 'Loading Chef Query' }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="animate-pulse">
          <Logo showWordmark={false} />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
