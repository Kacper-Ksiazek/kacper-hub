export const SCROLL_CHROME_THRESHOLD_PX = 400;
/** Past this the phone menu chip turns into a compact title bar. */
const SCROLLED_PX = 96;
/** Ignore direction changes smaller than this, so the bar does not flicker. */
const DIRECTION_SLACK_PX = 6;
let lastScrollTop = window.scrollY;

const button = document.querySelector<HTMLButtonElement>('.scroll-to-top');
const progress = document.querySelector<HTMLElement>('.scroll-progress');

const syncScrollChrome = () => {
  const scrollTop = window.scrollY;
  const show = scrollTop > SCROLL_CHROME_THRESHOLD_PX;
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollRange > 0 ? Math.min(1, Math.max(0, scrollTop / scrollRange)) : 0;

  const root = document.documentElement;
  root.toggleAttribute('data-scrolled', scrollTop > SCROLLED_PX);
  if (Math.abs(scrollTop - lastScrollTop) > DIRECTION_SLACK_PX) {
    root.dataset.scrollDir = scrollTop > lastScrollTop ? 'down' : 'up';
    lastScrollTop = scrollTop;
  }

  if (button) button.hidden = !show;
  if (progress) {
    progress.hidden = !show;
    progress.style.setProperty('--scroll-progress', String(ratio));
    progress.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  }
};

syncScrollChrome();
window.addEventListener('scroll', syncScrollChrome, { passive: true });

button?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
