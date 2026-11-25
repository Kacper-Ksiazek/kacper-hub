export const NAV_MOTION = {
  fadeMs: 170,
  outroLeadMs: 80,
  panelMs: 240,
  staggerMs: 45,
  introLeadMs: 110,
  introFadeMs: 170,
  introStaggerMs: 26,
} as const;

export const navOutroDurationMs = () => NAV_MOTION.outroLeadMs + NAV_MOTION.panelMs + 40;

/** Panel slide plus staggered chrome fade-in (desktop expand / mobile open). */
export const navIntroDurationMs = () =>
  NAV_MOTION.introLeadMs +
  NAV_MOTION.introStaggerMs * 3 +
  NAV_MOTION.introFadeMs +
  40;

export const waitMs = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

/** Ensures style changes are painted before the next motion step. */
export const flushFrames = (count = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => {
      if (left <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(left - 1));
    };
    requestAnimationFrame(() => step(count - 1));
  });

export const waitForSidebarChromeIntro = (sidebar: HTMLElement, maxMs: number) =>
  new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      sidebar.removeEventListener('animationend', onEnd);
      window.clearTimeout(fallback);
      resolve();
    };
    const onEnd = (event: AnimationEvent) => {
      if (event.animationName !== 'sidebar-chrome-in') return;
      if (!(event.target instanceof Element)) return;
      if (!event.target.classList.contains('tree') && !event.target.classList.contains('mobile-nav')) {
        return;
      }
      finish();
    };
    const fallback = window.setTimeout(finish, maxMs);
    sidebar.addEventListener('animationend', onEnd);
  });

export const waitForPanelTransition = (panel: HTMLElement, maxMs: number) =>
  new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      panel.removeEventListener('transitionend', onEnd);
      window.clearTimeout(fallback);
      resolve();
    };
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== panel || event.propertyName !== 'transform') return;
      finish();
    };
    const fallback = window.setTimeout(finish, maxMs);
    panel.addEventListener('transitionend', onEnd);
  });
