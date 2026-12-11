import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

/** One finite timeline, independent of the completed game and its RAF loop. */
export function createArcadeReturnAnimation({ consoleElement, results, onDone, onSwap = () => {}, phase = () => {} }) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const targets = results.targets;
  let timeline, swapped = false, finished = false, dead = false;
  const swap = () => {
    if (swapped || dead) return;
    swapped = true;
    consoleElement.hidden = true;
    results.show(false);
    onSwap();
  };
  const cleanListeners = () => { events.abort(); media.removeEventListener('change', reduced); };
  function finish() {
    if (dead || finished) return;
    finished = true;
    timeline?.kill();
    swap();
    gsap.set(consoleElement, { opacity: 0 });
    gsap.set(results.element, { opacity: 1 });
    gsap.set(targets, { autoAlpha: 1, y: 0 });
    cleanListeners();
    phase('COMPLETE');
    onDone();
  }
  function reduced() { if (media.matches) finish(); }
  const pause = () => { if (!finished) timeline?.pause(); };
  const resume = () => { if (!finished && !document.hidden) timeline?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume(), { signal: events.signal });
  document.addEventListener('freeze', pause, { signal: events.signal });
  document.addEventListener('resume', resume, { signal: events.signal });
  window.addEventListener('blur', pause, { signal: events.signal });
  window.addEventListener('focus', resume, { signal: events.signal });
  window.addEventListener('pagehide', pause, { signal: events.signal });
  window.addEventListener('pageshow', resume, { signal: events.signal });
  media.addEventListener('change', reduced);
  gsap.set(results.element, { opacity: 0 });
  gsap.set(targets, { autoAlpha: 0 });
  if (media.matches) finish();
  else {
    const out = readMotionDuration(consoleElement, '--duration-arcade-return-out');
    const paper = readMotionDuration(consoleElement, '--duration-arcade-return-paper');
    const reveal = readMotionDuration(consoleElement, '--duration-arcade-return-reveal');
    const distance = getComputedStyle(consoleElement).getPropertyValue('--arcade-results-reveal-distance').trim();
    timeline = gsap.timeline({ onComplete: finish });
    timeline.call(() => phase('OUT'), [], 0)
      .to(consoleElement, { opacity: 0, duration: out, ease: 'power1.in' }, 0)
      .call(() => { swap(); phase('PAPER'); }, [], out)
      .to(results.element, { opacity: 1, duration: paper, ease: 'power1.out' }, out)
      .call(() => phase('REVEAL'), [], out + paper)
      .fromTo(targets, { autoAlpha: 0, y: distance }, {
        autoAlpha: 1, y: 0, duration: reveal * .6,
        stagger: { amount: reveal * .4 }, ease: 'power2.out',
      }, out + paper);
  }
  return {
    finish,
    destroy() {
      if (dead) return;
      dead = true;
      timeline?.eventCallback('onComplete', null);
      timeline?.kill();
      cleanListeners();
      gsap.set([consoleElement, results.element, ...targets], { clearProps: 'opacity,visibility,transform' });
    },
  };
}
