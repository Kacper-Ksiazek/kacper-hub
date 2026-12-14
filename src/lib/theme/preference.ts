/** Stored in `localStorage` under the key `theme`. */
export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'theme';

export function parseThemePreference(stored: string | null): ThemePreference {
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

/** Resolved paint theme on `document.documentElement` (`data-theme`). */
export function effectiveTheme(
  preference: ThemePreference,
  prefersDark: boolean,
): 'light' | 'dark' {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return prefersDark ? 'dark' : 'light';
}

/** One button cycles explicit light and dark, then system, then light again. */
export function nextThemePreference(current: ThemePreference): ThemePreference {
  if (current === 'light') return 'dark';
  if (current === 'dark') return 'system';
  return 'light';
}

export function themeToggleAriaLabel(preference: ThemePreference): string {
  if (preference === 'light') return 'Switch to dark theme';
  if (preference === 'dark') return 'Switch to system theme';
  return 'Switch to light theme';
}