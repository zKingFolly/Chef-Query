import { CircleAlert, RotateCcw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({ message, onRetry, className = '' }) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-4 rounded-card border border-dashed border-line p-6 sm:flex-row sm:items-center ${className}`}
    >
      <CircleAlert className="size-6 shrink-0 text-danger" aria-hidden="true" />
      <p className="flex-1 text-ink-2">{message || 'Something went wrong while loading this.'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
}
