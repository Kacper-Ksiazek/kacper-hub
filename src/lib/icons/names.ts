/** Lucide icon names wired in `src/components/Icon.astro`. */
export const HUB_ICON_NAMES = [
  'ArrowUp',
  'ArrowUpRight',
  'BookOpen',
  'Check',
  'ChevronDown',
  'ChevronLeft',
  'ChevronRight',
  'ChevronsDownUp',
  'ChevronsUpDown',
  'Clock',
  'Copy',
  'Ellipsis',
  'FileJson',
  'FileText',
  'Folder',
  'GitPullRequest',
  'Hash',
  'Home',
  'LayoutGrid',
  'Lightbulb',
  'Link',
  'ListChecks',
  'Maximize2',
  'Menu',
  'Moon',
  'PanelLeftClose',
  'Search',
  'Shield',
  'Smartphone',
  'Sparkles',
  'Sun',
  'Terminal',
  'TriangleAlert',
  'Workflow',
  'X',
] as const;

export type HubIconName = (typeof HUB_ICON_NAMES)[number];

export function isHubIconName(value: string): value is HubIconName {
  return (HUB_ICON_NAMES as readonly string[]).includes(value);
}
