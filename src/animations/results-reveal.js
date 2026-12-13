import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';
/** Owned by page-transition: one coordinated timeline, no independent clock. */
export function createResultsReveal(element, controls) {
  const targets = [...element.querySelectorAll('.inside-page__label,.inside-page__divider,h1,.experimental-symbol,.experimental-subtitle,.inside-page__text,.experimental-proof h2,.experimental-value,.experimental-proof > p:not(.experimental-value),.experimental-closing'), controls];
  let activeTimeline;
  const events=new AbortController();
  const suspend=()=>{if(document.hidden)activeTimeline?.pause();else activeTimeline?.resume()};
  document.addEventListener('visibilitychange',suspend,{signal:events.signal});
  document.addEventListener('freeze',()=>activeTimeline?.pause(),{signal:events.signal});
  document.addEventListener('resume',suspend,{signal:events.signal});
  const finish = () => { activeTimeline=undefined; gsap.set(targets,{autoAlpha:1,clearProps:'transform'}); element.dataset.revealState='complete'; };
  return {
    finish,
    appendTo(timeline, start=0) {
      activeTimeline=timeline; element.dataset.revealState='revealing';
      const total=readMotionDuration(element,'--duration-results-reveal');
      timeline.fromTo(targets,{autoAlpha:0,y:4},{autoAlpha:1,y:0,duration:total/3,stagger:{amount:total*2/3},ease:'power1.out'},start).call(finish,[],start+total);
    },
    destroy() { events.abort(); activeTimeline=undefined; gsap.killTweensOf(targets); },
  };
}
