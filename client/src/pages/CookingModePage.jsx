import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, ListChecks, Pause, PartyPopper, Play, RotateCcw, Timer, X } from 'lucide-react';
import useRecipe from '../hooks/useRecipe';
import useCountdown, { formatClock } from '../hooks/useCountdown';
import { formatAmount } from '../lib/scaling';
import { MAX_SERVINGS } from '../components/recipe/ServingsStepper';
import RecipeNotFound from '../components/recipe/RecipeNotFound';
import FullPageLoader from '../components/FullPageLoader';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';

const timerButton =
  'inline-flex h-12 items-center gap-2 rounded-field px-5 font-semibold transition-colors disabled:opacity-40';

function TimerPanel({ step, index, timer }) {
  const mine = timer.stepIndex === index;
  const status = mine ? timer.status : 'idle';
  const remaining = mine ? timer.remainingMs : step.timerMinutes * 60_000;
  const otherActive = !mine && timer.stepIndex !== null && timer.status !== 'idle';

  return (
    <div
      className={`mt-10 rounded-panel border p-6 sm:p-7 ${status === 'done' ? 'border-lime bg-lime/10' : 'border-line bg-surface'}`}
    >
      <p className={`label-caps flex items-center gap-2 ${status === 'done' ? 'text-lime-ink' : 'text-ink-3'}`}>
        <Timer className="size-4" aria-hidden="true" />
        {status === 'done' ? "Time's up" : `Timer · ${step.timerMinutes} min`}
      </p>
      <p className="mt-2 font-display text-5xl font-bold tabular-nums sm:text-6xl">{formatClock(remaining)}</p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {status === 'idle' && (
          <button type="button" onClick={() => timer.start(index, step.timerMinutes)} className={`${timerButton} bg-primary text-on-primary hover:bg-primary-hover`}>
            <Play className="size-5" aria-hidden="true" /> Start timer
          </button>
        )}
        {status === 'running' && (
          <button type="button" onClick={timer.pause} className={`${timerButton} bg-primary text-on-primary hover:bg-primary-hover`}>
            <Pause className="size-5" aria-hidden="true" /> Pause
          </button>
        )}
        {status === 'paused' && (
          <button type="button" onClick={timer.resume} className={`${timerButton} bg-primary text-on-primary hover:bg-primary-hover`}>
            <Play className="size-5" aria-hidden="true" /> Resume
          </button>
        )}
        {status === 'done' && (
          <button type="button" onClick={() => timer.start(index, step.timerMinutes)} className={`${timerButton} bg-primary text-on-primary hover:bg-primary-hover`}>
            <Play className="size-5" aria-hidden="true" /> Start again
          </button>
        )}
        {mine && status !== 'idle' && (
          <button type="button" onClick={timer.reset} className={`${timerButton} border border-line text-ink hover:border-ink-3`}>
            <RotateCcw className="size-5" aria-hidden="true" /> Reset
          </button>
        )}
      </div>
      {otherActive && (
        <p className="mt-4 text-sm text-ink-3">Starting this timer replaces the one for step {timer.stepIndex + 1}.</p>
      )}
    </div>
  );
}

function Checklist({ recipe, factor, checked, onToggle, onClear }) {
  const done = recipe.ingredients.filter((ingredient) => checked.has(ingredient.id)).length;
  return (
    <section aria-labelledby="checklist-title" className="lg:sticky lg:top-28">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="checklist-title" className="text-2xl font-bold">
            Ingredients
          </h2>
          <p className="mt-1 text-sm text-ink-3" aria-live="polite">
            {done} of {recipe.ingredients.length} ready
          </p>
        </div>
        {done > 0 && (
          <button type="button" onClick={onClear} className="text-sm font-semibold text-primary-ink hover:underline">
            Clear
          </button>
        )}
      </div>
      <ul className="mt-4">
        {recipe.ingredients.map((ingredient) => {
          const isChecked = checked.has(ingredient.id);
          return (
            <li key={ingredient.id} className="border-b border-dashed border-line last:border-0">
              <label className="flex cursor-pointer items-start gap-3 py-3.5">
                <input type="checkbox" checked={isChecked} onChange={() => onToggle(ingredient.id)} className="peer sr-only" />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                    isChecked ? 'border-lime bg-lime text-[#141a04]' : 'border-line'
                  }`}
                >
                  {isChecked && <Check className="size-4" strokeWidth={3} />}
                </span>
                <span className={`flex-1 transition-colors ${isChecked ? 'text-ink-3 line-through' : 'text-ink'}`}>
                  {ingredient.name}
                  {ingredient.note && <span className="block text-sm text-ink-3 no-underline">{ingredient.note}</span>}
                </span>
                <span className={`shrink-0 text-right font-semibold tabular-nums ${isChecked ? 'text-ink-3' : 'text-ink-2'}`}>
                  {formatAmount(ingredient, factor)}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Steps slide in the direction the cook is moving through the recipe.
const STEP_MOTION = {
  enter: (direction) => ({ opacity: 0, x: direction * 40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.2, 0.7, 0.2, 1] } },
  exit: (direction) => ({ opacity: 0, x: direction * -40, transition: { duration: 0.18, ease: "easeIn" } }),
};

function CookingSession({ recipe, servings }) {
  const total = recipe.steps.length;
  // index === total -> finished. direction drives which way the step slides (+1 forward, -1 back).
  const [{ index, direction }, setStep] = useState({ index: 0, direction: 1 });
  const [panel, setPanel] = useState('steps'); // phones: 'steps' | 'ingredients'
  const [checked, setChecked] = useState(() => new Set());
  const timer = useCountdown();
  const finished = index >= total;
  const step = recipe.steps[index];
  const factor = servings / recipe.servings;

  const go = useCallback(
    (next) =>
      setStep((current) => {
        const target = Math.min(total, Math.max(0, typeof next === "function" ? next(current.index) : next));
        return target === current.index ? current : { index: target, direction: target > current.index ? 1 : -1 };
      }),
    [total],
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target.closest?.('input, textarea, select')) return;
      if (event.key === 'ArrowRight') go((value) => value + 1);
      if (event.key === 'ArrowLeft') go((value) => value - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [go]);

  const toggleChecked = (id) =>
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const timerElsewhere = timer.stepIndex !== null && timer.status !== 'idle' && timer.stepIndex !== index;
  const segment = (value, label, Icon) => (
    <button
      type="button"
      onClick={() => setPanel(value)}
      aria-pressed={panel === value}
      className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors ${
        panel === value ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'
      }`}
    >
      <Icon className="size-4" aria-hidden="true" /> {label}
    </button>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            to={`/recipes/${recipe.slug}`}
            aria-label="Exit Cooking Mode"
            className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-ink transition-colors hover:border-ink-3"
          >
            <X className="size-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="label-caps text-ink-3">Cooking Mode{servings !== recipe.servings ? ` · serves ${servings}` : ''}</p>
            <h1 className="truncate font-display text-lg font-bold">{recipe.title}</h1>
          </div>
          <div className="flex rounded-xl border border-line p-1 lg:hidden">
            {segment('steps', 'Steps', ChevronRight)}
            {segment('ingredients', 'Ingredients', ListChecks)}
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="Recipe progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.min(index + 1, total)}
          aria-valuetext={finished ? 'All steps done' : `Step ${index + 1} of ${total}`}
          className="h-1 bg-surface-2"
        >
          <motion.div
            className="h-full bg-primary"
            initial={false}
            animate={{ width: `${(Math.min(index + 1, total) / Math.max(total, 1)) * 100}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 lg:py-14">
        <section className={`overflow-x-clip ${panel === 'ingredients' ? 'hidden lg:block' : ''}`}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
          {finished ? (
            <motion.div key="done" custom={direction} variants={STEP_MOTION} initial="enter" animate="center" exit="exit">
              <PartyPopper className="size-10 text-lime-ink" strokeWidth={1.6} aria-hidden="true" />
              <p className="label-caps mt-6 text-lime-ink">All {total} steps done</p>
              <h2 className="mt-3 text-4xl leading-[1.3] font-bold sm:text-5xl">Enjoy your {recipe.title.toLowerCase()}.</h2>
              <p className="mt-5 max-w-lg text-lg text-ink-2">Thanks for cooking with Chef Query.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button as={Link} to={`/recipes/${recipe.slug}`} size="lg">
                  Back to recipe
                </Button>
                <Button variant="secondary" size="lg" onClick={() => go(0)}>
                  Start over
                </Button>
                <Button as={Link} to="/explore" variant="ghost" size="lg">
                  Find something else to cook
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key={step.id} custom={direction} variants={STEP_MOTION} initial="enter" animate="center" exit="exit">
              {/* Only the step itself is announced; the ticking timer below is not. */}
              <div aria-live="polite" aria-atomic="true">
                <h2 className="label-caps text-lime-ink">
                  Step {index + 1} of {total}
                </h2>
                <p className="mt-4 text-3xl leading-snug font-semibold sm:text-4xl lg:leading-[1.25]">
                  {step.text}
                </p>
              </div>
              {step.timerMinutes && <TimerPanel step={step} index={index} timer={timer} />}
            </motion.div>
          )}
          </AnimatePresence>
        </section>

        <aside className={panel === 'steps' ? 'hidden lg:block' : ''}>
          <Checklist
            recipe={recipe}
            factor={factor}
            checked={checked}
            onToggle={toggleChecked}
            onClear={() => setChecked(new Set())}
          />
        </aside>
      </main>

      {/* Time's-up announcement, wherever the cook is in the recipe */}
      <p className="sr-only" aria-live="assertive">
        {timer.status === 'done' ? `Time's up for step ${timer.stepIndex + 1}.` : ''}
      </p>

      <footer className="sticky bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        {timerElsewhere && (
          <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
            <button
              type="button"
              onClick={() => {
                go(timer.stepIndex);
                setPanel('steps');
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                timer.status === 'done' ? 'bg-lime text-[#141a04]' : 'bg-surface-2 text-ink'
              }`}
            >
              <Timer className="size-4" aria-hidden="true" />
              Step {timer.stepIndex + 1}:{' '}
              {timer.status === 'done' ? "time's up" : `${formatClock(timer.remainingMs)}${timer.status === 'paused' ? ' (paused)' : ''}`}
            </button>
          </div>
        )}
        <div className="mx-auto flex max-w-6xl gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="inline-flex h-14 flex-1 items-center justify-center gap-1.5 rounded-field border border-line font-semibold text-ink transition-colors hover:border-ink-3 disabled:opacity-35"
          >
            <ChevronLeft className="size-5" aria-hidden="true" /> Previous
          </button>
          {!finished && (
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="inline-flex h-14 flex-2 items-center justify-center gap-1.5 rounded-field bg-primary text-lg font-semibold text-on-primary transition-colors hover:bg-primary-hover"
            >
              {index === total - 1 ? 'Finish' : 'Next step'} <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function CookingModePage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const recipe = useRecipe(slug);

  useEffect(() => {
    if (recipe.data) document.title = `Cooking: ${recipe.data.title} · Chef Query`;
    return () => {
      document.title = 'Chef Query — Discover recipes. Share your taste.';
    };
  }, [recipe.data]);

  if (recipe.status === 'loading') return <FullPageLoader label="Loading Cooking Mode" />;
  if (recipe.status === 'error') {
    if (recipe.error?.status === 404) return <RecipeNotFound message={recipe.error.message} />;
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <ErrorState message={recipe.error?.message} onRetry={recipe.reload} />
      </div>
    );
  }

  const requested = Number.parseInt(params.get('servings'), 10);
  const servings = requested >= 1 && requested <= MAX_SERVINGS ? requested : recipe.data.servings;
  return <CookingSession key={recipe.data.id} recipe={recipe.data} servings={servings} />;
}
