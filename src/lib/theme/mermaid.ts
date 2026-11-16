import type { MermaidConfig } from 'mermaid';

import { readCssVar } from './css-vars';

type Palette = {
  ink: string;
  line: string;
  bg: string;
  raised: string;
  sunken: string;
  code: string;
  accent: string;
};

const lightPalette: Palette = {
  ink: '#111111',
  line: '#ebebeb',
  bg: '#ffffff',
  raised: '#ffffff',
  sunken: '#f5f5f5',
  code: '#fafafa',
  accent: '#b03d64',
};

const darkPalette: Palette = {
  ink: '#fafafa',
  line: '#2a2a2a',
  bg: '#0d0d0d',
  raised: '#1a1a1a',
  sunken: '#1a1a1a',
  code: '#1a1a1a',
  accent: '#ee8fab',
};

const themeCss = `
  .node .label, .edgeLabel, .cluster-label, .nodeLabel {
    font-family: inherit;
  }
  .edgePath path {
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

function channelHex(value: number): string {
  return Math.round(value).toString(16).padStart(2, '0');
}

/** Mermaid's color parser rejects `color(srgb …)`, which is what Chrome computes. */
function toHex(color: string, fallback: string): string {
  const srgb = color.match(/color\(srgb\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/);

  if (srgb) {
    const [red, green, blue] = srgb.slice(1).map((channel) => Number(channel) * 255);

    return `#${channelHex(red)}${channelHex(green)}${channelHex(blue)}`;
  }

  const rgb = color.match(/rgba?\(\s*([0-9.]+)[,\s]+([0-9.]+)[,\s]+([0-9.]+)/);

  if (rgb) {
    const [red, green, blue] = rgb.slice(1).map(Number);

    return `#${channelHex(red)}${channelHex(green)}${channelHex(blue)}`;
  }

  if (/^#[0-9a-f]{6}$/i.test(color)) return color;

  return fallback;
}

/** Resolve a CSS color expression to a hex color Mermaid can parse. */
function paint(expression: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;

  const probe = document.createElement('span');
  probe.hidden = true;
  probe.style.color = expression;
  document.documentElement.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();

  if (!color || color === 'rgba(0, 0, 0, 0)') return fallback;

  return toHex(color, fallback);
}

function mix(part: string, rest: string, percent: number, fallback: string): string {
  return paint(`color-mix(in srgb, ${part} ${percent}%, ${rest})`, fallback);
}

function palette(dark: boolean): Palette {
  const fallback = dark ? darkPalette : lightPalette;

  return {
    ink: paint(readCssVar('--ink', fallback.ink), fallback.ink),
    line: paint(readCssVar('--line', fallback.line), fallback.line),
    bg: paint(readCssVar('--bg', fallback.bg), fallback.bg),
    raised: paint(readCssVar('--bg-raised', fallback.raised), fallback.raised),
    sunken: paint(readCssVar('--bg-sunken', fallback.sunken), fallback.sunken),
    code: paint(readCssVar('--code-bg', fallback.code), fallback.code),
    accent: paint(readCssVar('--accent', fallback.accent), fallback.accent),
  };
}

function fontFamily(): string {
  const fallback = 'Geist Variable, sans-serif';

  if (typeof document === 'undefined') return fallback;

  return getComputedStyle(document.body).fontFamily || fallback;
}

/** Site-wide Mermaid init. Notes do not carry their own theme. */
export function mermaidSiteConfig(dark: boolean): MermaidConfig {
  const colors = palette(dark);
  const border = mix(colors.ink, colors.line, 42, colors.line);
  const edge = mix(colors.ink, colors.accent, 62, colors.ink);
  const family = fontFamily();

  return {
    theme: 'base',
    look: 'neo',
    htmlLabels: false,
    fontFamily: family,
    themeCSS: themeCss,
    themeVariables: {
      darkMode: dark,
      fontFamily: family,
      fontSize: '15px',
      useGradient: false,
      dropShadow: 'none',
      background: colors.bg,
      primaryColor: colors.raised,
      primaryTextColor: colors.ink,
      primaryBorderColor: border,
      secondaryColor: colors.sunken,
      secondaryTextColor: colors.ink,
      secondaryBorderColor: border,
      tertiaryColor: colors.code,
      tertiaryTextColor: colors.ink,
      tertiaryBorderColor: border,
      lineColor: edge,
      arrowheadColor: edge,
      defaultLinkColor: edge,
      textColor: colors.ink,
      nodeTextColor: colors.ink,
      mainBkg: colors.raised,
      nodeBkg: colors.raised,
      nodeBorder: border,
      clusterBkg: colors.sunken,
      clusterBorder: border,
      titleColor: colors.ink,
      edgeLabelBackground: colors.bg,
      noteBkgColor: colors.code,
      noteTextColor: colors.ink,
      noteBorderColor: border,
      actorBkg: colors.raised,
      actorBorder: border,
      actorTextColor: colors.ink,
      signalColor: colors.ink,
      labelBoxBkgColor: colors.raised,
      labelTextColor: colors.ink,
    },
    flowchart: {
      curve: 'basis',
      padding: 16,
      nodeSpacing: 36,
      rankSpacing: 44,
      diagramPadding: 8,
      wrappingWidth: 480,
      useMaxWidth: false,
    },
  };
}
