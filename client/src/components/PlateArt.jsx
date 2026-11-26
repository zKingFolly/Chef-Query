import { foodBackground } from '../lib/plateArt';

/** A painted plate (decorative). `palette` comes from lib/plateArt. */
export default function PlateArt({ palette, seed = 0, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`aspect-square rounded-full p-[9%] shadow-[inset_0_-6px_14px_rgba(0,0,0,0.25)] ${className}`}
      style={{ background: palette.rim }}
    >
      <div
        className="size-full rounded-full shadow-[inset_0_4px_12px_rgba(0,0,0,0.35)]"
        style={{ background: foodBackground(palette, seed) }}
      />
    </div>
  );
}
