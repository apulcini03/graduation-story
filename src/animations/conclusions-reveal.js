import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

/** Joins page-transition; owns no independent timeline. */
export function createConclusionsReveal(element) {
  const targets = [...element.querySelectorAll('[data-conclusions-reveal]')];
  const events = new AbortController(); let sequence;
  const resume = () => { if (!document.hidden) sequence?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? sequence?.pause() : resume(), { signal: events.signal });
  document.addEventListener('freeze', () => sequence?.pause(), { signal: events.signal });
  document.addEventListener('resume', resume, { signal: events.signal });
  function finish() { sequence = undefined; gsap.set(targets, { autoAlpha: 1, clearProps: 'transform' }); element.dataset.revealState = 'complete'; }
  return {
    finish,
    appendTo(timeline, start = 0) {
      sequence = timeline; element.dataset.revealState = 'revealing';
      const duration = readMotionDuration(element, '--duration-conclusions-reveal');
      timeline.fromTo(targets, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: duration / 3, stagger: { amount: duration * 2 / 3 }, ease: 'power1.out' }, start).call(finish, [], start + duration);
    },
    destroy() { events.abort(); sequence = undefined; gsap.killTweensOf(targets); },
  };
}
