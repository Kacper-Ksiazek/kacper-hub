import { BookOpen, ChevronRight, Folder, Home, Smartphone, type IconNode } from 'lucide';
import { restoreMobileNavScroll, writeMobileNavScroll } from './sidebar-scroll-persist';

const mobileNavQuery = matchMedia('(max-width: 760px)');
const reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');

const breadcrumbIcons: Record<string, IconNode> = {
  Home,
  Folder,
  BookOpen,
  Smartphone,
  ChevronRight,
};

const createBreadcrumbIcon = (name: string, size = 15) => {
  const node = breadcrumbIcons[name] ?? Folder;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('class', 'icon mobile-nav-crumb-icon');
  svg.setAttribute('aria-hidden', 'true');
  for (const [tag, attrs] of node) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value !== undefined) element.setAttribute(key, String(value));
    }
    svg.append(element);
  }
  return svg;
};

export const pathToPanelKey = (path: string) => (path === '' ? '__root__' : path);

const panelKeyToPath = (key: string) => (key === '__root__' ? '' : key);

export const initMobileNav = () => {
  const root = document.querySelector<HTMLElement>('.mobile-nav');
  const store = root?.querySelector<HTMLElement>('.mobile-nav-store');
  const stackEl = root?.querySelector<HTMLElement>('.mobile-nav-stack');
  const crumbsList = root?.querySelector<HTMLOListElement>('.mobile-nav-crumbs-list');
  if (!root || !store || !stackEl || !crumbsList) return;

  const templates = new Map<string, HTMLElement>();
  for (const panel of store.querySelectorAll<HTMLElement>('.mobile-nav-panel')) {
    templates.set(panel.dataset.mobilePanel ?? '__root__', panel);
  }

  let navStack: string[] = ['__root__'];
  let animating = false;
  let mobileScrollSaveTimer = 0;

  const persistFrameScroll = () => {
    const frame = stackEl.querySelector<HTMLElement>(':scope > .mobile-nav-frame');
    if (!frame) return;
    writeMobileNavScroll({
      key: frame.dataset.mobilePanel ?? '__root__',
      scrollTop: frame.scrollTop,
    });
  };

  const schedulePersistFrameScroll = () => {
    window.clearTimeout(mobileScrollSaveTimer);
    mobileScrollSaveTimer = window.setTimeout(persistFrameScroll, 120);
  };

  const fillCrumb = (target: HTMLElement, key: string) => {
    const panel = templates.get(key);
    const iconName = panel?.dataset.panelIcon ?? 'Folder';
    target.append(createBreadcrumbIcon(iconName));
    const label = document.createElement('span');
    label.className = 'mobile-nav-crumb-label';
    label.textContent = panel?.dataset.panelTitle ?? 'Home';
    target.append(label);
  };

  const syncChrome = () => {
    crumbsList.replaceChildren();
    for (let index = 0; index < navStack.length; index += 1) {
      const key = navStack[index] ?? '__root__';
      const item = document.createElement('li');
      item.className = 'mobile-nav-crumb-item';

      if (index === navStack.length - 1) {
        const current = document.createElement('span');
        current.className = 'mobile-nav-crumb is-current';
        current.setAttribute('aria-current', 'location');
        fillCrumb(current, key);
        item.append(current);
      } else {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'mobile-nav-crumb';
        link.dataset.mobileNavTo = key;
        fillCrumb(link, key);
        item.append(link);
      }

      crumbsList.append(item);
      if (index < navStack.length - 1) {
        const sep = document.createElement('li');
        sep.className = 'mobile-nav-crumb-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.append(createBreadcrumbIcon('ChevronRight', 14));
        crumbsList.append(sep);
      }
    }
  };

  const createFrame = (key: string) => {
    const template = templates.get(key);
    if (!template) return null;
    const frame = document.createElement('div');
    frame.className = 'mobile-nav-frame';
    frame.dataset.mobilePanel = key;
    frame.append(template.cloneNode(true));
    return frame;
  };

  const clearSlideClasses = () => {
    stackEl.classList.remove('is-sliding-forward', 'is-sliding-back', 'is-animating');
    stackEl.style.removeProperty('transform');
  };

  const waitForSlide = () =>
    new Promise<void>((resolve) => {
      if (reducedMotionQuery.matches) {
        resolve();
        return;
      }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        stackEl.removeEventListener('transitionend', onEnd);
        window.clearTimeout(timer);
        resolve();
      };
      const onEnd = (event: TransitionEvent) => {
        if (event.propertyName !== 'transform') return;
        finish();
      };
      const timer = window.setTimeout(finish, 350);
      stackEl.addEventListener('transitionend', onEnd);
    });

  const showPanelInstant = (key: string, breadcrumb: string[]) => {
    navStack = breadcrumb.length > 0 ? breadcrumb : [key];
    clearSlideClasses();
    stackEl.replaceChildren();
    const frame = createFrame(key);
    if (frame) stackEl.append(frame);
    syncChrome();
    restoreMobileNavScroll(stackEl);
  };

  const slideForward = async (path: string) => {
    const toKey = pathToPanelKey(path);
    if (!templates.has(toKey) || animating) return;
    const fromKey = navStack[navStack.length - 1] ?? '__root__';
    if (fromKey === toKey) return;

    const nextFrame = createFrame(toKey);
    if (!nextFrame) return;

    if (reducedMotionQuery.matches) {
      navStack = [...navStack, toKey];
      showPanelInstant(toKey, navStack);
      return;
    }

    animating = true;
    try {
      navStack = [...navStack, toKey];
      const currentFrame = stackEl.querySelector('.mobile-nav-frame');
      stackEl.append(nextFrame);
      clearSlideClasses();
      stackEl.classList.add('is-sliding-forward');
      void stackEl.offsetWidth;
      stackEl.classList.add('is-animating');
      await waitForSlide();
      currentFrame?.remove();
      clearSlideClasses();
      syncChrome();
    } finally {
      animating = false;
    }
  };

  const slideBack = async () => {
    if (navStack.length <= 1 || animating) return;
    const toKey = navStack[navStack.length - 2] ?? '__root__';
    const prevFrame = createFrame(toKey);
    if (!prevFrame) return;

    if (reducedMotionQuery.matches) {
      navStack = navStack.slice(0, -1);
      showPanelInstant(toKey, navStack);
      return;
    }

    animating = true;
    try {
      stackEl.prepend(prevFrame);
      clearSlideClasses();
      stackEl.classList.add('is-sliding-back');
      void stackEl.offsetWidth;
      stackEl.classList.add('is-animating');
      await waitForSlide();
      stackEl.lastElementChild?.remove();
      navStack = navStack.slice(0, -1);
      clearSlideClasses();
      syncChrome();
    } finally {
      animating = false;
    }
  };

  const popToKey = async (targetKey: string) => {
    const targetIndex = navStack.indexOf(targetKey);
    if (targetIndex < 0 || targetIndex >= navStack.length - 1 || animating) return;
    const stepsBack = navStack.length - 1 - targetIndex;
    if (stepsBack === 1) {
      await slideBack();
      return;
    }
    showPanelInstant(targetKey, navStack.slice(0, targetIndex + 1));
  };

  const resetStack = () => {
    showPanelInstant('__root__', ['__root__']);
  };

  const openToCurrentPage = () => {
    const currentLink = store.querySelector<HTMLElement>('[aria-current="page"]');
    if (!currentLink) {
      resetStack();
      return;
    }
    const panel = currentLink.closest<HTMLElement>('.mobile-nav-panel');
    const key = panel?.dataset.mobilePanel ?? '__root__';
    const path = panelKeyToPath(key);
    const breadcrumb: string[] = ['__root__'];
    if (path) {
      const parts = path.split('/');
      for (let index = 0; index < parts.length; index += 1) {
        breadcrumb.push(pathToPanelKey(parts.slice(0, index + 1).join('/')));
      }
    }
    const filtered = breadcrumb.filter((item) => templates.has(item));
    const target = filtered[filtered.length - 1] ?? '__root__';
    showPanelInstant(target, filtered.length > 0 ? filtered : ['__root__']);
    requestAnimationFrame(() => restoreMobileNavScroll(stackEl));
  };

  const ensureStackMounted = () => {
    if (stackEl.childElementCount === 0) resetStack();
  };

  stackEl.addEventListener('click', (event) => {
    if (!mobileNavQuery.matches || animating) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const drill = target.closest<HTMLButtonElement>('[data-mobile-drill]');
    if (!drill) return;
    event.preventDefault();
    void slideForward(drill.dataset.mobileDrill ?? '');
  });

  stackEl.addEventListener(
    'scroll',
    (event) => {
      if (!(event.target instanceof HTMLElement)) return;
      if (!event.target.classList.contains('mobile-nav-frame')) return;
      schedulePersistFrameScroll();
    },
    true,
  );

  crumbsList.addEventListener('click', (event) => {
    if (!mobileNavQuery.matches || animating) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const jump = target.closest<HTMLButtonElement>('[data-mobile-nav-to]');
    if (!jump) return;
    event.preventDefault();
    void popToKey(jump.dataset.mobileNavTo ?? '');
  });

  const syncViewport = () => {
    if (mobileNavQuery.matches) ensureStackMounted();
    else resetStack();
  };

  syncViewport();
  mobileNavQuery.addEventListener('change', syncViewport);
  ensureStackMounted();

  return { resetStack, openToCurrentPage };
};
