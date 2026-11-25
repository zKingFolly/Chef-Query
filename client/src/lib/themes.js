export const THEME_STORAGE_KEY = 'cq-theme';

export const THEMES = [
  { id: 'dark', label: 'Dark', description: 'Warm dark (default)', swatch: ['#0b0b0b', '#ff5a24'] },
  { id: 'light', label: 'Light', description: 'Warm paper', swatch: ['#f7f4f0', '#f4511e'] },
  { id: 'charcoal', label: 'Charcoal', description: 'Softer dark', swatch: ['#191614', '#ff602b'] },
];

export const DEFAULT_THEME = 'dark';

export function isThemeId(value) {
  return THEMES.some((theme) => theme.id === value);
}
