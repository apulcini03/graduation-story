import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';
export function createNarrativeReveal(element, controls) {
  const select = selector => element.querySelectorAll(selector);
  const heading=select('.inside-page__label,.narrative-section'), paths=select('svg path'), divider=select('.inside-page__divider'),title=select('h1'),text=select('.inside-page__text,.narrative-extra');
  const targets=[...heading,...divider,...title,...text,controls];
  function prepare(){
    element.dataset.revealState='prepared';
    gsap.set(targets,{autoAlpha:0});
    for(const path of paths){const length=path.getTotalLength();path.style.strokeDasharray=String(length);path.style.strokeDashoffset=String(length)}
  }
  function finish(){
    gsap.set(targets,{autoAlpha:1,clearProps:'transform'});
    for(const path of paths){path.style.removeProperty('stroke-dasharray');path.style.removeProperty('stroke-dashoffset')}
    element.dataset.revealState='complete';
  }
  return { prepare, finish,
    appendTo(timeline, start=timeline.duration()) {
      prepare();
      const time=name=>readMotionDuration(element,`--narrative-${name}`);
      timeline.call(()=>{element.dataset.revealState='revealing'},[],start)
        .to(heading,{autoAlpha:1,duration:time('heading'),ease:'power1.out'},start)
        .to(paths,{strokeDashoffset:0,duration:time('illustration'),ease:'none'},start+time('illustration-start'))
        .fromTo(divider,{autoAlpha:0,scaleX:.8},{autoAlpha:1,scaleX:1,duration:time('divider'),ease:'power1.out'},start+time('divider-start'))
        .fromTo(title,{autoAlpha:0,y:'0.4rem'},{autoAlpha:1,y:0,duration:time('title'),ease:'power2.out'},start+time('title-start'))
        .to(text,{autoAlpha:1,duration:time('text'),ease:'power1.out'},start+time('text-start'))
        .to(controls,{autoAlpha:1,duration:time('controls'),ease:'power1.out'},start+time('controls-start'))
        .call(finish,[],start+time('total'));
    },
    destroy(){gsap.killTweensOf([...targets,...paths]);finish();delete element.dataset.revealState;},
  };
}
