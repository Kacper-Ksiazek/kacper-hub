import { applyDocumentTheme, readThemePreference } from '../lib/theme/document-theme';
import {
  nextThemePreference,
  type ThemePreference,
  THEME_STORAGE_KEY,
  themeToggleAriaLabel,
} from '../lib/theme/preference';

function persistThemePreference(preference: ThemePreference): void {
  localStorage.setItem(THEME_STORAGE_KEY, preference);
}

function syncThemeToggles(preference: ThemePreference): void {
  const label = themeToggleAriaLabel(preference);
  for (const toggle of document.querySelectorAll<HTMLButtonElement>('.theme-toggle')) {
    toggle.setAttribute('aria-label', label);
  }
}

export function initThemeClient(): void {
  const preference = readThemePreference();
  applyDocumentTheme(preference);
  syncThemeToggles(preference);

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (readThemePreference() !== 'system') return;
    applyDocumentTheme('system');
    document.dispatchEvent(new Event('hub:theme'));
  });

  for (const toggle of document.querySelectorAll<HTMLButtonElement>('.theme-toggle')) {
    toggle.addEventListener('click', () => {
      const next = nextThemePreference(readThemePreference());
      persistThemePreference(next);
      applyDocumentTheme(next);
      syncThemeToggles(next);
      document.dispatchEvent(new Event('hub:theme'));
    });
  }
}