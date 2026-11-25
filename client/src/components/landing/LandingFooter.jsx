import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from '../Logo';
import ThemeMenu from '../ThemeMenu';
import Reveal from '../Reveal';

const COLUMNS = [
  {
    title: 'Find a meal',
    links: [
      { to: '/discover', label: 'Discover' },
      { to: '/explore', label: 'Search recipes' },
      { to: '/kitchen', label: "What's In My Kitchen?" },
      { to: '/budget', label: 'Budget Meals' },
    ],
  },
  {
    title: 'Your kitchen',
    links: [
      { to: '/favourites', label: 'Favourites' },
      { to: '/collections', label: 'Collections' },
      { to: '/recipes/new', label: 'Share a recipe' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/login', label: 'Sign in' },
      { to: '/signup', label: 'Create an account' },
    ],
  },
];

function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="bg-primary text-on-primary">
      <Reveal className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-end md:justify-between md:py-20">
        <div>
          <h2 id="final-cta-title" className="max-w-3xl text-4xl leading-[0.95] font-bold sm:text-6xl">
            Every family has a recipe worth writing down.
          </h2>
          <p className="mt-4 max-w-xl text-lg font-medium opacity-80">
            Grandma&apos;s ofada stew, your uncle&apos;s suya spice. Share it, with real quantities and clear steps.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            to="/signup"
            className="group inline-flex h-13 items-center gap-2 rounded-field bg-on-primary px-6 text-lg font-semibold text-[#f7f3ef] transition-transform hover:-translate-y-0.5 focus-visible:outline-on-primary"
          >
            Get started
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link
            to="/recipes/new"
            className="inline-flex h-13 items-center rounded-field border-2 border-on-primary/70 px-6 text-lg font-semibold transition-colors hover:bg-on-primary/10 focus-visible:outline-on-primary"
          >
            Share a recipe
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

export default function LandingFooter() {
  return (
    <>
      <FinalCta />
      <footer className="bg-bg">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Link to="/" aria-label="Chef Query home" className="inline-block rounded-xl">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm text-ink-3">
              Recipe discovery and sharing, with authentic Nigerian food first.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-ink-2">
              <ThemeMenu placement="top-start" />
              <span>Theme</span>
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="label-caps text-ink-3">{column.title}</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="text-sm text-ink-2 transition-colors hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-dashed border-line px-5 py-6 text-sm text-ink-3 sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Chef Query</p>
          {/* Terms page content has not been written; shown as text, not a dead link. */}
          <p>Terms of use · coming soon</p>
        </div>
      </footer>
    </>
  );
}
