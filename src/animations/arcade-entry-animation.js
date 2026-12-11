import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

/** Appended to the existing page-transition timeline; never owns a second clock. */
export function createArcadeEntryReveal(element, background, consoleElement) {
  const targets = [background, consoleElement];
  const finish = () => gsap.set(targets, { autoAlpha: 1 });
  return {
    finish,
    appendTo(timeline, start = 0) {
      const paper = readMotionDuration(element, '--duration-arcade-entry-background');
      const console = readMotionDuration(element, '--duration-arcade-entry-console');
      timeline.fromTo(background, { autoAlpha: 0 }, { autoAlpha: 1, duration: paper }, start)
        .fromTo(consoleElement, { autoAlpha: 0 }, { autoAlpha: 1, duration: console }, start + paper);
    },
    destroy() { gsap.killTweensOf(targets); finish(); },
  };
}
