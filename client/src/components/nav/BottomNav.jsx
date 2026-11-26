import { NavLink } from 'react-router-dom';
import { mobileNav } from './navItems';

export default function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {mobileNav.map(({ to, label, shortLabel, icon: Icon, emphasized }) => (
          <li key={to} className="flex">
            <NavLink
              to={to}
              end={to === '/recipes/new'}
              aria-label={shortLabel ? label : undefined}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors ${
                  isActive ? 'text-primary-ink' : 'text-ink-3 hover:text-ink'
                }`
              }
            >
              {({ isActive }) =>
                emphasized ? (
                  <>
                    <span
                      className={`-mt-6 grid size-12 place-items-center rounded-2xl bg-primary text-on-primary ring-4 ring-bg transition-transform duration-150 ${
                        isActive ? 'scale-105' : ''
                      }`}
                    >
                      <Icon className="size-6" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span aria-hidden="true">{shortLabel}</span>
                  </>
                ) : (
                  <>
                    <Icon className="size-5.5" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
                    <span aria-hidden={shortLabel ? 'true' : undefined}>{shortLabel ?? label}</span>
                  </>
                )
              }
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
