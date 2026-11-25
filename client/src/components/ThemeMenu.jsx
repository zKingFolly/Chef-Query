import { Palette } from 'lucide-react';
import usePopover from '../hooks/usePopover';
import ThemeOptions from './ThemeOptions';

export const POPOVER_PLACEMENTS = {
  right: 'bottom-0 left-full ml-4', // desktop sidebar: opens beside the rail
  'bottom-end': 'top-full right-0 mt-2', // top bars
  'top-start': 'bottom-full left-0 mb-2', // footers
};

export default function ThemeMenu({ placement = 'bottom-end' }) {
  const { open, rootRef, panelId, triggerProps } = usePopover();

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Change theme"
        {...triggerProps}
        className={`grid size-11 place-items-center rounded-2xl transition-colors hover:bg-surface-2 hover:text-ink ${
          open ? 'bg-surface-2 text-ink' : 'text-ink-3'
        }`}
      >
        <Palette className="size-5.5" strokeWidth={1.6} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={panelId}
          className={`absolute z-50 w-56 rounded-card border border-line bg-surface p-2 shadow-2xl shadow-black/30 ${POPOVER_PLACEMENTS[placement]}`}
        >
          <ThemeOptions name="theme-menu" compact />
        </div>
      )}
    </div>
  );
}
