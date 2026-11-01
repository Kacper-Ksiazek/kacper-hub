export function clampSidebarWidth(value: number): number {
  return Math.min(560, Math.max(280, Math.round(value)));
}
