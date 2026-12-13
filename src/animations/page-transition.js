import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

export function createPageTransition(scope) {
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let timeline,resolve,replace,reveal,swapped=false,disposed=false;
  const restore=()=>{gsap.set(scope,{clearProps:'opacity,visibility,transform'});scope.removeAttribute('inert');scope.removeAttribute('aria-busy')};
  function stop(){if(timeline){timeline.eventCallback('onComplete',null);timeline.kill();timeline=undefined}}
  function swap(){if(!swapped){swapped=true;replace()}}
  function finish(){
    if(!resolve)return;
    stop();const done=resolve;resolve=undefined;
    try{swap();reveal?.()?.finish();restore();done(true)}catch{restore();done(false)}
    replace=reveal=undefined;
  }
  function enter(initial=false){
    stop();
    try{
      swap();const motion=reveal?.();
      if(motion?.static){finish();return}
      if(initial && !motion){finish();return}
      timeline=gsap.timeline({paused:true,onComplete:finish});
      if(motion){gsap.set(scope,{autoAlpha:1,y:0});motion.appendTo(timeline,0)}
      else timeline.fromTo(scope,{autoAlpha:0,y:getComputedStyle(scope).getPropertyValue('--book-reveal-distance').trim()},{autoAlpha:1,y:0,duration:initial?0:readMotionDuration(scope,'--duration-page-in'),ease:'power2.out'});
      gsap.ticker.tick();timeline.play(0);
    }catch{finish()}
  }
  const change=e=>{if(e.matches)finish()};media.addEventListener('change',change);
  return {
    play(render,options={}){
      if(disposed||resolve)return Promise.resolve(false);
      swapped=false;replace=render;reveal=options.reveal;
      return new Promise(done=>{
        resolve=done;scope.setAttribute('inert','');scope.setAttribute('aria-busy','true');
        if(scope.contains(document.activeElement))document.activeElement.blur();
        if(media.matches)return finish();
        if(options.initial)return enter(true);
        timeline=gsap.timeline({onComplete:()=>enter()}).to(scope,{autoAlpha:0,duration:options.outDuration ?? readMotionDuration(scope,'--duration-page-out'),ease:'power1.in'});
      });
    },
    destroy(){disposed=true;stop();const done=resolve;resolve=undefined;replace=reveal=undefined;restore();done?.(false);media.removeEventListener('change',change)},
  };
}
