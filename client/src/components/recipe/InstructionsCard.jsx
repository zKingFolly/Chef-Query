import { Link } from 'react-router-dom';
import { ChefHat, Timer } from 'lucide-react';
import { formatDuration } from '../../lib/format';
import Button from '../ui/Button';

export default function InstructionsCard({ recipe, cookHref }) {
  return (
    <section aria-labelledby="instructions-title" className="rounded-panel border border-line bg-surface p-6 sm:p-8 print:border-0 print:p-0">
      <h2 id="instructions-title" className="text-3xl font-bold">
        Instructions
      </h2>
      <ol className="mt-6 flex flex-col gap-6">
        {recipe.steps.map((step) => (
          <li key={step.id} className="flex gap-4">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-on-primary"
              aria-hidden="true"
            >
              {step.order}
            </span>
            <div className="pt-1.5">
              <p className="sr-only">Step {step.order}</p>
              <p className="leading-relaxed text-ink">{step.text}</p>
              {step.timerMinutes && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-lime/12 px-2.5 py-1 text-sm font-semibold text-lime-ink">
                  <Timer className="size-3.5" aria-hidden="true" /> {formatDuration(step.timerMinutes)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col items-start gap-3 border-t border-dashed border-line pt-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <p className="text-ink-2">Ready? Follow along one step at a time.</p>
        <Button as={Link} to={cookHref} size="lg">
          <ChefHat className="size-5" aria-hidden="true" /> Start cooking
        </Button>
      </div>
    </section>
  );
}
