import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { formatLongDate } from '../../lib/format';
import Avatar from '../../components/Avatar';
import InlineLoader from '../../components/InlineLoader';

// Favourites and Collections are their own pages; they are linked here so the Me area is the
// single personal hub on phones (the bottom bar has no room for them).
const TABS = [
  { to: '/me', label: 'Profile', end: true },
  { to: '/me/recipes', label: 'My recipes' },
  { to: '/favourites', label: 'Favourites' },
  { to: '/collections', label: 'Collections' },
  { to: '/me/history', label: 'History' },
  { to: '/me/settings', label: 'Settings' },
];

export default function MeLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="flex items-center gap-5">
        <Avatar user={user} size="size-16 sm:size-20 text-xl" />
        <div className="min-w-0">
          <p className="label-caps text-lime-ink">Me</p>
          <h1 className="mt-1 truncate text-4xl leading-[1.3] font-bold">{user.fullName}</h1>
          <p className="truncate text-sm text-ink-3">
            @{user.username} · joined {formatLongDate(user.joinedAt)}
          </p>
        </div>
      </header>

      <nav aria-label="Me" className="-mx-5 mt-8 overflow-x-auto border-b border-line px-5 scrollbar-none sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        <ul className="flex gap-1">
          {TABS.map((tab) => (
            <li key={tab.to} className="shrink-0">
              <NavLink
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `relative inline-flex h-12 items-center px-3 text-sm font-semibold transition-colors ${
                    isActive ? 'text-ink' : 'text-ink-3 hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {tab.label}
                    {isActive && (
                      <motion.span
                        layoutId="me-tab-underline"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        className="mt-8"
      >
        <Suspense fallback={<InlineLoader className="min-h-64" />}>
          <Outlet />
        </Suspense>
      </motion.div>
    </div>
  );
}
