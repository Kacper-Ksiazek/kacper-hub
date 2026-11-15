import { activeHeadingIndex } from './toc';

/** A heading counts as current once its top passes this far below the viewport top. */
const ACTIVE_OFFSET_PX = 120;
const COPIED_MS = 1400;

const headings = [...document.querySelectorAll<HTMLElement>('.entry .prose :is(h2, h3)[id]')];

// Permalink on each heading: following it updates the hash, and the full URL is copied.
for (const heading of headings) {
  const anchor = document.createElement('a');
  anchor.className = 'heading-anchor';
  anchor.href = `#${heading.id}`;
  anchor.textContent = '#';
  anchor.setAttribute('aria-label', `Copy link to section: ${heading.textContent?.trim() ?? ''}`);
  anchor.addEventListener('click', () => {
    const url = new URL(`#${heading.id}`, location.href).toString();
    navigator.clipboard?.writeText(url).then(
      () => {
        anchor.classList.add('is-copied');
        window.setTimeout(() => anchor.classList.remove('is-copied'), COPIED_MS);
      },
      () => {},
    );
  });
  heading.append(anchor);
}

// Scroll spy for the rail and the inline table of contents.
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]')];

if (links.length > 0 && headings.length > 0) {
  let frame = 0;
  let activeSlug = '';

  const sync = () => {
    frame = 0;
    // Near the end of the page the last headings never scroll up to the offset line,
    // so at the bottom the final section stays current.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const index = atBottom
      ? headings.length - 1
      : activeHeadingIndex(
          headings.map((heading) => heading.getBoundingClientRect().top),
          ACTIVE_OFFSET_PX,
        );
    const slug = headings[index]?.id ?? '';
    if (slug === activeSlug) return;
    activeSlug = slug;
    for (const link of links) {
      if (link.dataset.tocLink === slug) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(sync);
  };

  sync();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });

  // Picking a section from the inline list closes it so the section is visible.
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.toc-inline [data-toc-link]')) {
    link.addEventListener('click', () => link.closest('details')?.removeAttribute('open'));
  }
}
