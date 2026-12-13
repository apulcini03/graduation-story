import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

/** Appended to the existing page-transition timeline; never runs a second clock. */
export function createCelebrationReveal(element, controls) {
  const heading = element.querySelectorAll('.inside-page__label,.inside-page__divider:first-of-type,h1');
  const laurel = element.querySelector('[data-emblem=laurel]');
  const ornaments = element.querySelector('[data-emblem=ornaments]');
  const cap = element.querySelector('[data-emblem=cap]');
  const distinction = element.querySelector('.celebration-distinction');
  const text = element.querySelectorAll('.celebration-text,.celebration-closing,.celebration-divider');
  const targets = [...heading, laurel, ornaments, cap, distinction, ...text, controls];
  const paths = [...laurel.querySelectorAll('path'), ...ornaments.querySelectorAll('path,circle')];
  const events = new AbortController(); let timeline;
  const resume = () => { if (!document.hidden) timeline?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? timeline?.pause() : resume(), { signal: events.signal });
  document.addEventListener('freeze', () => timeline?.pause(), { signal: events.signal });
  document.addEventListener('resume', resume, { signal: events.signal });
  function finish() {
    timeline = undefined; gsap.set(targets, { autoAlpha: 1, clearProps: 'transform,clipPath' });
    for (const path of paths) { path.style.removeProperty('stroke-dasharray'); path.style.removeProperty('stroke-dashoffset'); }
    element.dataset.revealState = 'complete';
  }
  return {
    finish,
    appendTo(sequence, start = 0) {
      timeline = sequence; element.dataset.revealState = 'revealing';
      const time = token => readMotionDuration(element, `--celebration-${token}`);
      const durations = ['heading','laurel','cap','distinction','text','controls'].map(time);
      const starts = durations.map((_, i) => durations.slice(0, i).reduce((a,b) => a+b, start));
      gsap.set(targets, { autoAlpha: 0 });
      for (const path of paths) { const length=path.getTotalLength(); path.style.strokeDasharray=String(length); path.style.strokeDashoffset=String(length); }
      sequence.to(heading, { autoAlpha: 1, duration: durations[0], ease: 'power1.out' }, starts[0])
        .set([laurel, ornaments], { autoAlpha: 1 }, starts[1])
        .to(paths, { strokeDashoffset: 0, duration: durations[1], ease: 'power1.inOut' }, starts[1])
        .to(cap, { autoAlpha: 1, duration: durations[2], ease: 'power1.out' }, starts[2])
        .fromTo(distinction, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: durations[3], ease: 'power2.out' }, starts[3])
        .to(text, { autoAlpha: 1, duration: durations[4], ease: 'power1.out' }, starts[4])
        .to(controls, { autoAlpha: 1, duration: durations[5], ease: 'power1.out' }, starts[5])
        .call(finish, [], starts[5] + durations[5]);
    },
    destroy() { events.abort(); timeline=undefined; gsap.killTweensOf([...targets,...paths]); },
  };
}
