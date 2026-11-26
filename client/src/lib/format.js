/** 45 -> "45 min", 75 -> "1 hr 15 min", 120 -> "2 hr" */
export function formatDuration(minutes) {
  if (minutes == null) return '';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

/** "2 Nov" (adds the year when it differs from this year) */
export function formatShortDate(iso) {
  const date = new Date(iso);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

/** 12750 -> "₦12,750" */
export function formatNaira(amount) {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

/** "18 Nov 2026" */
export function formatLongDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "just now", "5 minutes ago", "yesterday", "3 weeks ago" */
export function formatRelativeTime(iso, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  if (Math.abs(seconds) < 45) return 'just now';
  const units = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3600],
    ['minute', 60],
  ];
  const [unit, size] = units.find(([, length]) => Math.abs(seconds) >= length) ?? units[units.length - 1];
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / size), unit);
}

export const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Challenging' };

export function formatDifficulty(value) {
  return DIFFICULTY_LABELS[value] ?? value;
}
