import { relativeDay } from '../../lib/content/dates';
import { wikiDefinitionForPath, type WikiDefinition } from './wiki';

for (const node of document.querySelectorAll<HTMLTimeElement>('.entry-meta-updated time')) {
  if (node.dateTime) node.textContent = `Updated ${relativeDay(node.dateTime)}`;
}

const popover = document.querySelector<HTMLElement>('#wiki-popover');
const popoverTitle = popover?.querySelector('strong');
const popoverBody = popover?.querySelector('p');
const definitions = JSON.parse(document.getElementById('wiki-definitions')?.textContent || '{}') as Record<
  string,
  WikiDefinition
>;

if (popover && popoverTitle && popoverBody) {
  let showTimer = 0;
  let hideTimer = 0;
  let current: HTMLAnchorElement | null = null;

  const place = (link: HTMLAnchorElement) => {
    popover.hidden = false;
    const rect = link.getBoundingClientRect();
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    const above = rect.top - height - 10;
    const top = above >= 8 ? above : Math.min(rect.bottom + 10, window.innerHeight - height - 8);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  };

  const show = (link: HTMLAnchorElement) => {
    const path = new URL(link.href, location.origin).pathname;
    const entry = wikiDefinitionForPath(definitions, path);
    const description = (entry?.description || link.dataset.description || '').trim();
    if (!description) return;
    current?.removeAttribute('aria-describedby');
    current = link;
    link.setAttribute('aria-describedby', popover.id);
    popoverTitle.textContent = entry?.title || link.dataset.title || link.textContent;
    popoverBody.textContent = description;
    place(link);
  };

  const hide = () => {
    current?.removeAttribute('aria-describedby');
    current = null;
    popover.hidden = true;
  };

  const scheduleHide = () => {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hide, 120);
  };

  for (const link of document.querySelectorAll<HTMLAnchorElement>('a.wiki-link')) {
    link.addEventListener('mouseenter', () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(showTimer);
      showTimer = window.setTimeout(() => show(link), 150);
    });
    link.addEventListener('mouseleave', () => {
      window.clearTimeout(showTimer);
      scheduleHide();
    });
    link.addEventListener('focus', () => show(link));
    link.addEventListener('blur', scheduleHide);
  }
  popover.addEventListener('mouseenter', () => window.clearTimeout(hideTimer));
  popover.addEventListener('mouseleave', scheduleHide);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
  });
  window.addEventListener(
    'scroll',
    () => {
      if (current) place(current);
    },
    { passive: true },
  );
}
