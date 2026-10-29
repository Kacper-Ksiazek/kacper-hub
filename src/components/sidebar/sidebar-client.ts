import {
  SIDEBAR_ENTRY_TYPES,
  SIDEBAR_FILTER_LABELS,
  clampSidebarWidth,
  everyTypeSelected,
  toggleTypeFilter,
  typeFilterLabel,
} from './filters';

const sidebarCollapsedKey = 'sidebar-collapsed';
const desktopNav = () => matchMedia('(min-width: 761px)').matches;
const sidebar = document.getElementById('sidebar');
const navToggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
const sidebarCollapse = document.querySelector<HTMLButtonElement>('.sidebar-collapse');

const syncNavToggle = () => {
  const collapsed = document.documentElement.dataset.sidebarCollapsed === 'true';
  if (navToggle) {
    navToggle.setAttribute('aria-expanded', String(!collapsed));
    navToggle.setAttribute('aria-label', collapsed ? 'Show navigation' : 'Open menu');
  }
  sidebarCollapse?.setAttribute('aria-expanded', String(!collapsed));
};

const setSidebarCollapsed = (collapsed: boolean) => {
  if (collapsed) {
    document.documentElement.dataset.sidebarCollapsed = 'true';
    localStorage.setItem(sidebarCollapsedKey, 'true');
    sidebar?.classList.remove('is-open');
  } else {
    delete document.documentElement.dataset.sidebarCollapsed;
    localStorage.removeItem(sidebarCollapsedKey);
  }
  syncNavToggle();
};

syncNavToggle();

sidebarCollapse?.addEventListener('click', () => {
  if (!desktopNav()) return;
  setSidebarCollapsed(true);
});

navToggle?.addEventListener('click', () => {
  if (desktopNav() && document.documentElement.dataset.sidebarCollapsed === 'true') {
    setSidebarCollapsed(false);
    return;
  }
  const open = sidebar?.classList.toggle('is-open') ?? false;
  navToggle.setAttribute('aria-expanded', String(open));
});

const types = SIDEBAR_ENTRY_TYPES;
let selected = new Set<string>(types);
const options = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const summary = document.querySelector('.type-filter-value');

const applyFilters = () => {
  const allOn = everyTypeSelected(selected, types);
  for (const option of options) {
    const value = option.dataset.filter ?? '';
    option.setAttribute('aria-selected', String(value === 'all' ? allOn : selected.has(value)));
  }
  if (summary) summary.textContent = typeFilterLabel(selected, types, SIDEBAR_FILTER_LABELS);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-entry-type]')) {
    link.hidden = !selected.has(link.dataset.entryType ?? '');
  }
  for (const folder of [...document.querySelectorAll<HTMLElement>('[data-folder]')].reverse()) {
    const entries = [
      ...folder.querySelectorAll<HTMLElement>(':scope > .tree-children > [data-entry-type]'),
    ].some((link) => !link.hidden);
    const nested = [...folder.querySelectorAll<HTMLElement>(':scope > .tree-children > [data-folder]')].some(
      (child) => !child.hidden,
    );
    folder.hidden = !entries && !nested;
  }
};

for (const option of options) {
  option.addEventListener('click', () => {
    selected = toggleTypeFilter(selected, option.dataset.filter ?? '', types);
    applyFilters();
  });
}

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

const setBranch = (node: HTMLElement, open: boolean) => {
  setOpen(node, open);
  for (const nested of node.querySelectorAll<HTMLElement>('[data-folder]')) setOpen(nested, open);
};

const placeMenu = (panel: HTMLElement) => {
  const button = document.querySelector<HTMLElement>(`[popovertarget="${panel.id}"]`);
  if (!button) return;
  const rect = button.getBoundingClientRect();
  panel.style.top = `${rect.bottom + 4}px`;
  if (panel.classList.contains('type-filter-menu')) {
    panel.style.left = `${rect.left}px`;
    panel.style.width = `${rect.width}px`;
    return;
  }
  const width = panel.offsetWidth;
  const left = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8);
  panel.style.left = `${left}px`;
};

for (const panel of document.querySelectorAll<HTMLElement>('.tree-menu, .type-filter-menu')) {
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
  resizeHandle.classList.add('is-dragging');
  resizeHandle.setPointerCapture(event.pointerId);
  const move = (moveEvent: PointerEvent) => setSidebarWidth(moveEvent.clientX);
  const stop = (upEvent: PointerEvent) => {
    resizeHandle.classList.remove('is-dragging');
    localStorage.setItem('sidebar-width', String(setSidebarWidth(upEvent.clientX)));
    resizeHandle.removeEventListener('pointermove', move);
    resizeHandle.removeEventListener('pointerup', stop);
  };
  resizeHandle.addEventListener('pointermove', move);
  resizeHandle.addEventListener('pointerup', stop);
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
