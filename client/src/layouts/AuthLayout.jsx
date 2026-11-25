import { Link, Outlet } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeMenu from '../components/ThemeMenu';

// Ingredient-to-dish pairs that illustrate What's In My Kitchen? (real dishes, no claims or figures).
const PAIRINGS = [
  { have: 'Rice, tomatoes, tatashe', cook: 'Jollof rice' },
  { have: 'Egusi, ugwu, palm oil', cook: 'Egusi soup' },
  { have: 'Honey beans, onions', cook: 'Ewa agoyin' },
  { have: 'Ripe plantain, eggs', cook: 'Dodo & egg sauce' },
];

export default function AuthLayout() {
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="corner-glow" aria-hidden="true" />

      <div className="relative z-10 flex flex-col px-5 py-5 sm:px-10 lg:px-16">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Chef Query home" className="rounded-xl">
            <Logo />
          </Link>
          <ThemeMenu />
        </header>
        <main className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-104">
            <Outlet />
          </div>
        </main>
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
        >
          Browse recipes without an account <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden border-l border-line bg-surface lg:flex lg:flex-col lg:justify-end lg:p-14 xl:p-20"
      >
        <p className="label-caps text-lime-ink">Tonight&apos;s question</p>
        <p className="mt-4 max-w-md font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] text-ink xl:text-6xl">
          What can I cook with what I already have?
        </p>
        <ul className="mt-12 max-w-md">
          {PAIRINGS.map(({ have, cook }) => (
            <li
              key={cook}
              className="flex items-baseline justify-between gap-6 border-b border-dashed border-line py-4 first:border-t"
            >
              <span className="text-ink-2">{have}</span>
              <span className="shrink-0 font-display font-semibold text-ink">{cook}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
