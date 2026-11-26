import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_THEME, THEME_STORAGE_KEY, isThemeId } from '../lib/themes';

const ThemeContext = createContext(null);

function readInitialTheme() {
  // index.html applies the stored theme before paint; reuse that value.
  const applied = document.documentElement.dataset.theme;
  return isThemeId(applied) ? applied : DEFAULT_THEME;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable (private mode); the theme still applies for this visit.
    }
  }, [theme]);

  // Stable setter: effects elsewhere (account theme sync) depend on it.
  const safeSetTheme = useCallback((next) => {
    if (isThemeId(next)) setTheme(next);
  }, []);
  const value = useMemo(() => ({ theme, setTheme: safeSetTheme }), [theme, safeSetTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
