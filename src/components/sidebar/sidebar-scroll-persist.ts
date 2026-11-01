export const SIDEBAR_TREE_SCROLL_KEY = 'sidebar-tree-scroll';
export const MOBILE_NAV_SCROLL_KEY = 'mobile-nav-scroll';

export type MobileNavScrollState = {
  key: string;
  scrollTop: number;
};

export const readTreeScroll = (): number | null => {
  try {
    const raw = sessionStorage.getItem(SIDEBAR_TREE_SCROLL_KEY);
    if (raw == null) return null;
    const value = Number.parseFloat(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

export const writeTreeScroll = (scrollTop: number) => {
  try {
    sessionStorage.setItem(SIDEBAR_TREE_SCROLL_KEY, String(scrollTop));
  } catch {
    /* sessionStorage unavailable */
  }
};

export const restoreTreeScroll = (tree: HTMLElement | null | undefined) => {
  const value = readTreeScroll();
  if (value == null || !tree) return;
  tree.scrollTop = value;
};

export const readMobileNavScroll = (): MobileNavScrollState | null => {
  try {
    const raw = sessionStorage.getItem(MOBILE_NAV_SCROLL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MobileNavScrollState;
    if (typeof parsed.key !== 'string' || !Number.isFinite(parsed.scrollTop)) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeMobileNavScroll = (state: MobileNavScrollState) => {
  try {
    sessionStorage.setItem(MOBILE_NAV_SCROLL_KEY, JSON.stringify(state));
  } catch {
    /* sessionStorage unavailable */
  }
};

export const restoreMobileNavScroll = (stackEl: HTMLElement | null | undefined) => {
  const saved = readMobileNavScroll();
  if (!saved || !stackEl) return;
  const frame = stackEl.querySelector<HTMLElement>(`.mobile-nav-frame[data-mobile-panel="${saved.key}"]`);
  if (frame) frame.scrollTop = saved.scrollTop;
};

export const isSidebarNavigationLink = (link: HTMLAnchorElement) => {
  if (link.target === '_blank' || link.hasAttribute('download')) return false;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return false;
  if (url.pathname === location.pathname && url.hash) return false;
  return Boolean(link.closest('#sidebar'));
};
