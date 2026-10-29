import { describe, expect, test } from 'vitest';
import { mermaidSiteConfig } from './mermaid';

describe('mermaidSiteConfig', () => {
  test('applies one look and does not auto-wrap labels', () => {
    const config = mermaidSiteConfig(false);

    expect(config.look).toBe('neo');
    expect(config.htmlLabels).toBe(false);
    expect(config.theme).toBe('base');
    expect(config.flowchart?.useMaxWidth).toBe(false);
    expect(config.flowchart?.curve).toBe('basis');
    expect(config.themeVariables.primaryColor).toBe('#ffffff');
    expect(config.themeVariables.darkMode).toBe(false);
    expect(config.themeVariables.fontFamily).toBe('Geist Variable, sans-serif');
  });

  test('flags dark mode when the document theme is unavailable', () => {
    const config = mermaidSiteConfig(true);

    expect(config.themeVariables.darkMode).toBe(true);
    expect(config.themeVariables.primaryColor).toBe('#26191c');
  });
});
