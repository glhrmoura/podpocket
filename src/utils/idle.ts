let pageIdle: Promise<void> | null = null;
let pageIdleReached = false;

export function isPageIdle(): boolean {
  return pageIdleReached;
}
let pageSettled: Promise<void> | null = null;

function afterNextPaint(resolve: () => void) {
  requestAnimationFrame(() => setTimeout(resolve));
}

function onIdle(resolve: () => void) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => resolve(), { timeout: 4000 });
  } else {
    setTimeout(resolve, 200);
  }
}

export function whenPageIdle(): Promise<void> {
  if (!pageIdle) {
    pageIdle = new Promise((resolve) => {
      const done = () => {
        pageIdleReached = true;
        resolve();
      };
      const settle = () => afterNextPaint(() => onIdle(done));
      if (document.readyState === 'complete') settle();
      else window.addEventListener('load', settle, { once: true });
    });
  }

  return pageIdle;
}

export function whenPageSettled(): Promise<void> {
  if (!pageSettled) {
    pageSettled = whenPageIdle().then(
      () => new Promise((resolve) => setTimeout(() => onIdle(resolve), 1000))
    );
  }

  return pageSettled;
}

const ENGAGEMENT_FALLBACK_MS = 15000;
const INTERACTION_EVENTS = [
  'pointerdown',
  'keydown',
  'scroll',
  'touchstart',
] as const;
let userEngaged: Promise<void> | null = null;

export function whenUserEngaged(): Promise<void> {
  if (!userEngaged) {
    userEngaged = new Promise((resolve) => {
      const finish = () => {
        window.clearTimeout(timer);
        for (const event of INTERACTION_EVENTS) {
          window.removeEventListener(event, finish, true);
        }
        resolve();
      };
      const timer = window.setTimeout(finish, ENGAGEMENT_FALLBACK_MS);
      for (const event of INTERACTION_EVENTS) {
        window.addEventListener(event, finish, {
          capture: true,
          passive: true,
        });
      }
    });
  }

  return userEngaged;
}
