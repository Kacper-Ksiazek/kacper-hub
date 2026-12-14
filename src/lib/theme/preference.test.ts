import { describe, expect, test } from 'vitest';
import {
  effectiveTheme,
  nextThemePreference,
  parseThemePreference,
  themeToggleAriaLabel,
} from './preference';

describe('parseThemePreference', () => {
  test('accepts stored light, dark, and system', () => {
    expect(parseThemePreference('light')).toBe('light');
    expect(parseThemePreference('dark')).toBe('dark');
    expect(parseThemePreference('system')).toBe('system');
  });

  test('defaults missing or unknown values to system', () => {
    expect(parseThemePreference(null)).toBe('system');
    expect(parseThemePreference('')).toBe('system');
    expect(parseThemePreference('auto')).toBe('system');
  });
});

describe('effectiveTheme', () => {
  test('honors explicit light and dark', () => {
    expect(effectiveTheme('light', true)).toBe('light');
    expect(effectiveTheme('light', false)).toBe('light');
    expect(effectiveTheme('dark', false)).toBe('dark');
    expect(effectiveTheme('dark', true)).toBe('dark');
  });

  test('follows prefers-color-scheme when preference is system', () => {
    expect(effectiveTheme('system', true)).toBe('dark');
    expect(effectiveTheme('system', false)).toBe('light');
  });
});

describe('nextThemePreference', () => {
  test('cycles light → dark → system → light', () => {
    expect(nextThemePreference('light')).toBe('dark');
    expect(nextThemePreference('dark')).toBe('system');
    expect(nextThemePreference('system')).toBe('light');
  });
});

describe('themeToggleAriaLabel', () => {
  test('names the next mode in the cycle', () => {
    expect(themeToggleAriaLabel('light')).toBe('Switch to dark theme');
    expect(themeToggleAriaLabel('dark')).toBe('Switch to system theme');
    expect(themeToggleAriaLabel('system')).toBe('Switch to light theme');
  });
});