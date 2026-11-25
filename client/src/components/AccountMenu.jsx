import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, Settings, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePopover from '../hooks/usePopover';
import Avatar from './Avatar';
import { POPOVER_PLACEMENTS } from './ThemeMenu';

const itemClass =
  'flex w-full items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink';

/** Signed in: avatar opening a small menu. Signed out: a sign-in link. */
export default function AccountMenu({ placement = 'bottom-end', signedOutClassName = '' }) {
  const { user, logout } = useAuth();
  const { open, close, rootRef, panelId, triggerProps } = usePopover();
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    return (
      <Link
        to="/login"
        aria-label="Sign in"
        className={`grid size-11 place-items-center rounded-2xl text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink ${signedOutClassName}`}
      >
        <LogIn className="size-5.5" strokeWidth={1.6} aria-hidden="true" />
      </Link>
    );
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      close();
      navigate('/discover');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={`Account menu for ${user.fullName}`}
        {...triggerProps}
        className="grid size-11 place-items-center rounded-2xl transition-colors hover:bg-surface-2"
      >
        <Avatar user={user} />
      </button>
      {open && (
        <div
          id={panelId}
          className={`absolute z-50 w-60 rounded-card border border-line bg-surface p-2 shadow-2xl shadow-black/30 ${POPOVER_PLACEMENTS[placement]}`}
        >
          <div className="border-b border-dashed border-line px-3 pt-2 pb-3">
            <p className="truncate font-semibold text-ink">{user.fullName}</p>
            <p className="truncate text-sm text-ink-3">@{user.username}</p>
          </div>
          <div className="pt-2">
            <Link to="/me" onClick={close} className={itemClass}>
              <UserRound className="size-4" aria-hidden="true" /> Profile
            </Link>
            <Link to="/me/settings" onClick={close} className={itemClass}>
              <Settings className="size-4" aria-hidden="true" /> Settings
            </Link>
            <button type="button" onClick={handleSignOut} disabled={signingOut} className={`${itemClass} disabled:opacity-60`}>
              <LogOut className="size-4" aria-hidden="true" /> {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
