import { effectiveTheme, parseThemePreference, type ThemePreference, THEME_STORAGE_KEY } from './preference';

export function prefersColorSchemeDark(): boolean {
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

export function readThemePreference(): ThemePreference {
  try {
    return parseThemePreference(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

export function applyDocumentTheme(preference: ThemePreference): void {
  const theme = effectiveTheme(preference, prefersColorSchemeDark());
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = preference;
}