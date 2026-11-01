import { clampSidebarWidth } from './filters';
import { initMobileNav } from './mobile-nav';
import {
  flushFrames,
  navIntroDurationMs,
  navOutroDurationMs,
  waitForPanelTransition,
  waitForSidebarChromeIntro,
  waitMs,
} from './sidebar-motion';
import {
  isSidebarNavigationLink,
  restoreTreeScroll,
  writeMobileNavScroll,
  writeTreeScroll,
} from './sidebar-scroll-persist';

const sidebarCollapsedKey = 'sidebar-collapsed';
const desktopNav = () => matchMedia('(min-width: 761px)').matches;
const sidebar = document.getElementById('sidebar');
const navToggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
const sidebarBackdrop = document.querySelector<HTMLButtonElement>('.sidebar-backdrop');
const sidebarCollapse = document.querySelector<HTMLButtonElement>('.sidebar-collapse');
const mobileNav = initMobileNav();
const tree = document.querySelector<HTMLElement>('.tree');
const drawerMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');

let drawerClosing = false;
let desktopPanelAnimating = false;

const clearMobileDrawerMotionClasses = () => {
  sidebar?.classList.remove('is-closing', 'is-slide-out');
};

const finishMobileDrawerClose = () => {
  drawerClosing = false;
  clearMobileDrawerMotionClasses();
  sidebar?.classList.remove('is-open');
  unlockPageScroll();
  mobileNav?.resetStack();
};

const startMobileDrawerClose = async () => {
  if (!sidebar?.classList.contains('is-open')) {
    delete document.documentElement.dataset.navDrawerOpen;
    return;
  }
  if (drawerClosing) return;

  drawerClosing = true;
  sidebar.classList.remove('is-open');
  sidebar.classList.add('is-closing');
  delete document.documentElement.dataset.navDrawerOpen;
  navToggle?.setAttribute('aria-expanded', 'false');

  if (drawerMotionQuery.matches) {
    finishMobileDrawerClose();
    return;
  }

  await waitMs(0);
  sidebar.classList.add('is-slide-out');
  await waitForPanelTransition(sidebar, navOutroDurationMs());
  finishMobileDrawerClose();
};

const openMobileDrawer = () => {
  if (drawerClosing) return;
  clearMobileDrawerMotionClasses();
  sidebar?.classList.add('is-open');
  document.documentElement.dataset.navDrawerOpen = 'true';
  lockPageScroll();
  mobileNav?.openToCurrentPage();
  navToggle?.setAttribute('aria-expanded', 'true');
};

const runDesktopSidebarCollapse = async () => {
  if (!sidebar || desktopPanelAnimating || document.documentElement.dataset.sidebarCollapsed === 'true') {
    return;
  }
  desktopPanelAnimating = true;
  sidebar.classList.remove('is-expanding', 'is-slide-in');
  sidebar.classList.add('is-collapsing');

  if (drawerMotionQuery.matches) {
    document.documentElement.dataset.sidebarCollapsed = 'true';
    localStorage.setItem(sidebarCollapsedKey, 'true');
    sidebar.classList.remove('is-collapsing', 'is-slide-out');
    desktopPanelAnimating = false;
    syncNavToggle();
    return;
  }

  await waitMs(0);
  document.documentElement.classList.add('sidebar-shell-outro');
  sidebar.classList.add('is-slide-out');
  document.documentElement.dataset.sidebarCollapsed = 'true';
  localStorage.setItem(sidebarCollapsedKey, 'true');
  syncNavToggle();
  await waitForPanelTransition(sidebar, navOutroDurationMs());
  document.documentElement.classList.remove('sidebar-shell-outro');
  sidebar.classList.remove('is-collapsing', 'is-slide-out');
  desktopPanelAnimating = false;
};

const runDesktopSidebarExpand = async () => {
  if (!sidebar || desktopPanelAnimating || document.documentElement.dataset.sidebarCollapsed !== 'true') {
    return;
  }
  desktopPanelAnimating = true;
  sidebar.classList.remove('is-collapsing', 'is-slide-out', 'is-expanding', 'is-slide-in');
  sidebar.classList.add('is-expanding');
  document.documentElement.classList.add('sidebar-shell-intro');
  delete document.documentElement.dataset.sidebarCollapsed;
  localStorage.removeItem(sidebarCollapsedKey);
  syncNavToggle();

  if (drawerMotionQuery.matches) {
    document.documentElement.classList.remove('sidebar-shell-intro');
    sidebar.classList.remove('is-expanding', 'is-slide-in');
    desktopPanelAnimating = false;
    return;
  }

  await flushFrames(2);
  sidebar.classList.add('is-slide-in');
  await waitForSidebarChromeIntro(sidebar, navIntroDurationMs());
  document.documentElement.classList.remove('sidebar-shell-intro');
  sidebar.classList.remove('is-expanding', 'is-slide-in');
  desktopPanelAnimating = false;
};

let treeScrollSaveTimer = 0;

const persistSidebarScrollForNavigation = () => {
  if (desktopNav()) {
    if (tree) writeTreeScroll(tree.scrollTop);
    return;
  }
  const frame = document.querySelector<HTMLElement>('.mobile-nav-stack > .mobile-nav-frame');
  if (!frame) return;
  writeMobileNavScroll({
    key: frame.dataset.mobilePanel ?? '__root__',
    scrollTop: frame.scrollTop,
  });
};

tree?.addEventListener(
  'scroll',
  () => {
    if (!desktopNav()) return;
    window.clearTimeout(treeScrollSaveTimer);
    treeScrollSaveTimer = window.setTimeout(() => {
      if (tree) writeTreeScroll(tree.scrollTop);
    }, 120);
  },
  { passive: true },
);

sidebar?.addEventListener(
  'click',
  (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a');
    if (!(link instanceof HTMLAnchorElement) || !isSidebarNavigationLink(link)) return;
    persistSidebarScrollForNavigation();
  },
  true,
);

let lockedScrollY = 0;
let pageScrollLocked = false;

const lockPageScroll = () => {
  if (pageScrollLocked) return;
  lockedScrollY = window.scrollY;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.top = `-${lockedScrollY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
  pageScrollLocked = true;
};

const unlockPageScroll = () => {
  if (!pageScrollLocked) return;
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  window.scrollTo(0, lockedScrollY);
  pageScrollLocked = false;
};

const syncNavToggle = () => {
  const collapsed = document.documentElement.dataset.sidebarCollapsed === 'true';
  if (navToggle) {
    navToggle.setAttribute('aria-expanded', String(!collapsed));
    navToggle.setAttribute('aria-label', collapsed ? 'Show navigation' : 'Open menu');
  }
  sidebarCollapse?.setAttribute('aria-expanded', String(!collapsed));
};

const setMobileDrawerOpen = (open: boolean) => {
  if (open) {
    openMobileDrawer();
    return;
  }
  void startMobileDrawerClose();
};

const setSidebarCollapsed = (collapsed: boolean) => {
  if (collapsed) {
    void runDesktopSidebarCollapse();
    if (!desktopNav()) setMobileDrawerOpen(false);
    return;
  }
  void runDesktopSidebarExpand();
};

syncNavToggle();

sidebarCollapse?.addEventListener('click', () => {
  if (!desktopNav()) return;
  void runDesktopSidebarCollapse();
});

navToggle?.addEventListener('click', () => {
  if (desktopNav()) {
    if (document.documentElement.dataset.sidebarCollapsed === 'true') {
      void runDesktopSidebarExpand();
    }
    return;
  }
  setMobileDrawerOpen(!sidebar?.classList.contains('is-open'));
});

sidebarBackdrop?.addEventListener('click', () => {
  if (desktopNav()) return;
  setMobileDrawerOpen(false);
});

document.querySelector<HTMLButtonElement>('.sidebar-close')?.addEventListener('click', () => {
  if (desktopNav()) return;
  setMobileDrawerOpen(false);
});

const treeKey = 'tree-open';
const persistTree = () => {
  const open = [...document.querySelectorAll<HTMLElement>('[data-folder].is-open')].map(
    (node) => node.dataset.folder ?? '',
  );
  localStorage.setItem(treeKey, JSON.stringify(open.filter(Boolean)));
};
const setOpen = (node: HTMLElement, open: boolean) => {
  node.classList.toggle('is-open', open);
  const toggle = node.querySelector<HTMLButtonElement>(':scope > .tree-row > .tree-toggle');
  const title = node.querySelector(':scope > .tree-row > a span')?.textContent ?? 'folder';
  toggle?.setAttribute('aria-expanded', String(open));
  toggle?.setAttribute('aria-label', `${open ? 'Collapse' : 'Expand'} ${title}`);
  persistTree();
};
const currentLink = document.querySelector('[aria-current="page"]');
let ancestor = currentLink?.closest<HTMLElement>('[data-folder]');
while (ancestor) {
  if (!ancestor.classList.contains('is-open')) ancestor.classList.add('is-open');
  const toggle = ancestor.querySelector<HTMLButtonElement>(':scope > .tree-row > .tree-toggle');
  toggle?.setAttribute('aria-expanded', 'true');
  ancestor = ancestor.parentElement?.closest<HTMLElement>('[data-folder]') ?? null;
}
persistTree();

requestAnimationFrame(() => restoreTreeScroll(tree));

const setBranch = (node: HTMLElement, open: boolean) => {
  setOpen(node, open);
  for (const nested of node.querySelectorAll<HTMLElement>('[data-folder]')) setOpen(nested, open);
};

const placeMenu = (panel: HTMLElement) => {
  const button = document.querySelector<HTMLElement>(`[popovertarget="${panel.id}"]`);
  if (!button) return;
  const rect = button.getBoundingClientRect();
  panel.style.top = `${rect.bottom + 4}px`;
  const width = panel.offsetWidth;
  const left = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8);
  panel.style.left = `${left}px`;
};

for (const panel of document.querySelectorAll<HTMLElement>('.tree-menu')) {
  panel.addEventListener('toggle', () => {
    if (panel.matches(':popover-open')) placeMenu(panel);
  });
}

const setSidebarWidth = (value: number) => {
  const width = clampSidebarWidth(value);
  document.documentElement.style.setProperty('--sidebar-width', `${width}px`);
  return width;
};
const resizeHandle = document.querySelector<HTMLElement>('.sidebar-resize');
resizeHandle?.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  document.documentElement.classList.add('sidebar-resizing');
  resizeHandle.classList.add('is-dragging');
  resizeHandle.setPointerCapture(event.pointerId);
  const move = (moveEvent: PointerEvent) => setSidebarWidth(moveEvent.clientX);
  const stop = (upEvent: PointerEvent) => {
    document.documentElement.classList.remove('sidebar-resizing');
    resizeHandle.classList.remove('is-dragging');
    localStorage.setItem('sidebar-width', String(setSidebarWidth(upEvent.clientX)));
    resizeHandle.removeEventListener('pointermove', move);
    resizeHandle.removeEventListener('pointerup', stop);
  };
  resizeHandle.addEventListener('pointermove', move);
  resizeHandle.addEventListener('pointerup', stop);
  resizeHandle.addEventListener('pointercancel', stop);
});
resizeHandle?.addEventListener('keydown', (event) => {
  const current =
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sidebar-width')) || 360;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const next = setSidebarWidth(current + (event.key === 'ArrowRight' ? 16 : -16));
  localStorage.setItem('sidebar-width', String(next));
});

document.querySelector('.tree')?.addEventListener('click', (event) => {
  if (!(event instanceof MouseEvent)) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const branch = target.closest<HTMLButtonElement>('[data-branch]');
  if (branch) {
    const node = branch.closest<HTMLElement>('[data-folder]');
    if (!node) return;
    setBranch(node, branch.dataset.branch === 'expand');
    branch.closest<HTMLElement>('.tree-menu')?.hidePopover();
    return;
  }
  const toggle = target.closest<HTMLButtonElement>('.tree-toggle');
  const node = toggle?.closest<HTMLElement>('[data-folder]');
  if (!toggle || !node) return;
  setOpen(node, !node.classList.contains('is-open'));
});
