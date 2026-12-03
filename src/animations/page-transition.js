import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

export function createPageTransition(scope) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timeline, resolve, replace, swapped = false, disposed = false;
  const restore = () => { gsap.set(scope, { clearProps: 'opacity,visibility,transform' }); scope.removeAttribute('inert'); scope.removeAttribute('aria-busy'); };
  function swap() { if (!swapped) { swapped = true; replace(); } }
  function finish() {
    if (!resolve) return;
    timeline?.kill(); timeline = undefined;
    const done = resolve; resolve = undefined;
    try { swap(); restore(); done(true); } catch { restore(); done(false); }
    replace = undefined;
  }
  const change = event => { if (event.matches) finish(); };
  media.addEventListener('change', change);
  return {
    play(render) {
      if (disposed || resolve) return Promise.resolve(false);
      swapped = false; replace = render;
      return new Promise(done => {
        resolve = done;
        scope.setAttribute('inert',''); scope.setAttribute('aria-busy','true');
        if (scope.contains(document.activeElement)) document.activeElement.blur();
        if (media.matches) return finish();
        timeline = gsap.timeline({ onComplete: finish })
          .to(scope, { autoAlpha: 0, duration: readMotionDuration(scope,'--duration-page-out'), ease: 'power1.in' })
          .call(() => { try { swap(); } catch { finish(); } })
          .set(scope, { y: getComputedStyle(scope).getPropertyValue('--book-reveal-distance').trim() })
          .to(scope, { autoAlpha: 1, y: 0, duration: readMotionDuration(scope,'--duration-page-in'), ease: 'power2.out' });
      });
    },
    destroy() {
      disposed = true; timeline?.kill(); timeline = undefined;
      const done = resolve; resolve = undefined; replace = undefined;
      restore(); done?.(false); media.removeEventListener('change',change);
    },
  };
}
