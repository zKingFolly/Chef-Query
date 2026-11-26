import { Link, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import Logo from '../Logo';
import ThemeMenu from '../ThemeMenu';
import AccountMenu from '../AccountMenu';
import { discoveryNav, personalNav } from './navItems';

/** Arrowed tooltip shown on hover and keyboard focus. Visual only; the control has its own accessible name. */
function RailTooltip({ label }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-full z-50 ml-4 -translate-x-1 -translate-y-1/2 rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink opacity-0 shadow-lg shadow-black/25 transition-[opacity,translate] duration-150 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 group-has-[[aria-expanded=true]]:hidden"
    >
      <span className="absolute top-1/2 -left-[5px] size-2.5 -translate-y-1/2 rotate-45 border-b border-l border-line bg-surface-2" />
      {label}
    </span>
  );
}

const RAIL_SPRING = { type: 'spring', stiffness: 460, damping: 36 };

function RailLink({ to, label, icon: Icon }) {
  return (
    <li className="group relative">
      <NavLink
        to={to}
        aria-label={label}
        end={to === '/recipes/new'}
        className={({ isActive }) =>
          `grid size-12 place-items-center rounded-2xl transition-colors duration-150 ${
            isActive ? 'text-primary-ink' : 'text-ink-3 hover:bg-surface-2 hover:text-ink'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <>
                {/* Both glide to the newly active item (shared layout animation) */}
                <motion.span
                  layoutId="rail-active-bg"
                  transition={RAIL_SPRING}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-primary/14"
                />
                {/* Accent bar on the rail's outer edge: 88px rail, 48px item => 20px offset */}
                <motion.span
                  layoutId="rail-active-edge"
                  transition={RAIL_SPRING}
                  aria-hidden="true"
                  className="absolute top-2.5 -left-5 h-7 w-1 rounded-r-full bg-primary"
                />
              </>
            )}
            <Icon className="relative size-5.5" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
          </>
        )}
      </NavLink>
      <RailTooltip label={label} />
    </li>
  );
}

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[88px] flex-col items-center border-r border-line bg-surface py-5 md:flex print:hidden">
      <Link to="/discover" aria-label="Chef Query, Discover" className="mb-7 rounded-xl">
        <Logo showWordmark={false} />
      </Link>

      <nav aria-label="Main" className="flex flex-1 flex-col items-center">
        <ul className="flex flex-col gap-1.5">
          {discoveryNav.map((item) => (
            <RailLink key={item.to} {...item} />
          ))}
        </ul>
        <hr className="my-4 w-8 border-line" />
        <ul className="flex flex-col gap-1.5">
          {personalNav.map((item) => (
            <RailLink key={item.to} {...item} />
          ))}
        </ul>
      </nav>

      <div className="flex flex-col items-center gap-1.5">
        <div className="group relative">
          <ThemeMenu placement="right" />
          <RailTooltip label="Theme" />
        </div>
        <div className="group relative">
          <AccountMenu placement="right" />
          <RailTooltip label="Account" />
        </div>
      </div>
    </aside>
  );
}
