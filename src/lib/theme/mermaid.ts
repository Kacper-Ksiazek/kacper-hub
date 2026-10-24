import { readCssVar } from './css-vars';

export type MermaidThemeVariables = Record<string, string>;

function semanticMermaidThemeVariables(): MermaidThemeVariables {
  return {
    primaryColor: readCssVar('--bg-raised', '#ffffff'),
    primaryBorderColor: readCssVar('--line', '#d1c6cd'),
    primaryTextColor: readCssVar('--ink', '#0f0e0e'),
    secondaryColor: readCssVar('--bg-sunken', '#f0eae8'),
    tertiaryColor: readCssVar('--code-bg', '#ece9eb'),
    lineColor: readCssVar('--line', '#d1c6cd'),
    textColor: readCssVar('--ink', '#0f0e0e'),
    mainBkg: readCssVar('--bg', '#fbf5f3'),
    nodeBorder: readCssVar('--line', '#d1c6cd'),
    clusterBkg: readCssVar('--bg-sunken', '#f0eae8'),
    titleColor: readCssVar('--ink', '#0f0e0e'),
    edgeLabelBackground: readCssVar('--bg', '#fbf5f3'),
  };
}

/** Mermaid `themeVariables` for the light hub palette, sourced from CSS custom properties. */
export function lightMermaidThemeVariables(): MermaidThemeVariables {
  return semanticMermaidThemeVariables();
}

/** Mermaid `themeVariables` for dark mode, from active semantic tokens on `:root`. */
export function darkMermaidThemeVariables(): MermaidThemeVariables {
  return semanticMermaidThemeVariables();
}
