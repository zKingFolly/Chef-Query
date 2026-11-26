import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeMenu from '../components/ThemeMenu';
import InlineLoader from '../components/InlineLoader';

/** Outline version of the logo mark, used only as a faint background shape. */
function LogoOutline({ className }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1" className={className}>
      <rect x="0.5" y="0.5" width="31" height="31" rx="9.5" />
      <circle cx="15" cy="15" r="7" strokeWidth="1.6" />
      <path d="M19.5 19.5l5 5" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Decorative layer behind the form: faint outline logo marks only. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <div className="corner-glow" />
      <LogoOutline className="absolute -top-20 -left-24 size-80 -rotate-12 text-primary opacity-[0.12]" />
      <LogoOutline className="absolute top-[38%] -right-28 hidden size-96 rotate-16 text-primary opacity-[0.08] md:block" />
      <LogoOutline className="absolute -bottom-24 left-[12%] size-72 rotate-8 text-primary opacity-[0.08]" />
      <LogoOutline className="absolute top-[14%] right-[18%] hidden size-28 -rotate-6 text-primary opacity-[0.1] lg:block" />
    </div>
  );
}

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Backdrop />

      {/* z-20 so the theme menu's dropdown sits above the form area (both were z-10, and main came later) */}
      <header className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-10">
        <Link to="/" aria-label="Chef Query home" className="rounded-xl">
          <Logo />
        </Link>
        <ThemeMenu />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md rounded-panel border border-line bg-surface/85 p-6 shadow-2xl shadow-black/25 backdrop-blur-md sm:p-9">
          <Suspense fallback={<InlineLoader className="min-h-64" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <footer className="relative z-10 flex justify-center px-5 pt-2 pb-8">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
        >
          Browse recipes without an account <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </footer>
    </div>
  );
}
