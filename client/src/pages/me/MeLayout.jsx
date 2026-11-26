import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatLongDate } from '../../lib/format';
import Avatar from '../../components/Avatar';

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

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="flex items-center gap-5">
        <Avatar user={user} size="size-16 sm:size-20 text-xl" />
        <div className="min-w-0">
          <p className="label-caps text-lime-ink">Me</p>
          <h1 className="mt-1 truncate text-4xl leading-tight font-bold sm:text-5xl">{user.fullName}</h1>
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
                  `relative inline-flex h-12 items-center px-3 text-sm font-semibold transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full ${
                    isActive ? 'text-ink after:bg-primary' : 'text-ink-3 hover:text-ink'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
