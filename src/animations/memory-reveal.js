import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

export function createMemoryReveal(element, controls) {
  const heading = element.querySelectorAll('.inside-page__label,.inside-page__divider,h1');
  const frame = element.querySelector('.memory-frame');
  const picture = element.querySelector('.memory-picture');
  const progress = element.querySelector('.memory-progress');
  const targets = [...heading, frame, picture, progress, controls];
  const events = new AbortController();
  let timeline;
  const resume = () => { if (!document.hidden) timeline?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? timeline?.pause() : resume(), { signal: events.signal });
  document.addEventListener('freeze', () => timeline?.pause(), { signal: events.signal });
  document.addEventListener('resume', resume, { signal: events.signal });
  function finish() { timeline = undefined; gsap.set(targets, { autoAlpha: 1, clearProps: 'transform' }); element.dataset.revealState = 'complete'; }
  return {
    finish,
    appendTo(sequence, start = 0) {
      timeline = sequence; element.dataset.revealState = 'revealing';
      const duration = readMotionDuration(element, '--duration-memory-reveal');
      const zoom = Number(getComputedStyle(element).getPropertyValue('--memory-reveal-scale'));
      sequence.fromTo(heading, { autoAlpha: 0 }, { autoAlpha: 1, duration: duration * .3 }, start)
        .fromTo(frame, { autoAlpha: 0 }, { autoAlpha: 1, duration: duration * .5 }, start + duration * .2)
        .fromTo(picture, { scale: zoom }, { scale: 1, duration: duration * .7, ease: 'power1.out' }, start + duration * .2)
        .fromTo([progress, controls], { autoAlpha: 0 }, { autoAlpha: 1, duration: duration * .3 }, start + duration * .7)
        .call(finish, [], start + duration);
    },
    destroy() { events.abort(); timeline = undefined; gsap.killTweensOf(targets); },
  };
}
