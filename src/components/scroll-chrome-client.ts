export const SCROLL_CHROME_THRESHOLD_PX = 400;

const button = document.querySelector<HTMLButtonElement>('.scroll-to-top');
const progress = document.querySelector<HTMLElement>('.scroll-progress');

const syncScrollChrome = () => {
  const scrollTop = window.scrollY;
  const show = scrollTop > SCROLL_CHROME_THRESHOLD_PX;
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const ratio =
    scrollRange > 0 ? Math.min(1, Math.max(0, scrollTop / scrollRange)) : 0;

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
