import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

export function createLetterAnimation(scope) {
  const media = matchMedia('(prefers-reduced-motion: reduce)'), events = new AbortController();
  let timeline, feedback, done, finishAction, dead = false, transforms = [];
  const original = new Map();
  function cancel() { timeline?.eventCallback('onComplete', null); timeline?.kill(); timeline = undefined; const resolve = done; done = finishAction = undefined; resolve?.(false); }
  function finish() { if (!done) return; timeline?.eventCallback('onComplete', null); timeline?.kill(); timeline = undefined; const resolve = done, apply = finishAction; done = finishAction = undefined; apply?.(); resolve(true); }
  const resume = () => { if (!document.hidden) {timeline?.resume();feedback?.resume();} };
  const pause = () => {timeline?.pause();feedback?.pause();};
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume(), {signal:events.signal});
  document.addEventListener('freeze', pause, {signal:events.signal}); document.addEventListener('resume', resume, {signal:events.signal});
  media.addEventListener('change', event => { if (event.matches) finish(); }, {signal:events.signal});
  return {
    prepare(root, targets, changeLayout) {
      const before = targets.map(node => ({node, rect:node.getBoundingClientRect()}));
      for(const {node} of before)original.set(node,node.getAttribute('style'));
      changeLayout();
      transforms = before.map(({node,rect})=>{
        const after=node.getBoundingClientRect();
        gsap.set(node,{x:rect.left-after.left,y:rect.top-after.top,scaleX:node.matches('.inside-page__content,.conclusions-controls')?1:rect.width/after.width,scaleY:node.matches('.inside-page__content,.conclusions-controls')?1:rect.height/after.height,transformOrigin:'0 0'});
        return {node};
      });
      gsap.set(root,{autoAlpha:0});
    },
    settle(root, body) {
      cancel();for(const {node}of transforms)gsap.set(node,{clearProps:'transform,transformOrigin'});
      gsap.killTweensOf(root);root.style.opacity='1';root.style.visibility='visible';gsap.set(body,{clearProps:'transform,opacity,visibility'});
    },
    reveal(root) {
      cancel(); if (dead) return Promise.resolve(false);
      return new Promise(resolve => {
        done = resolve;
        finishAction = () => { for(const {node} of transforms)gsap.set(node,{clearProps:'transform,transformOrigin'});gsap.set(root,{autoAlpha:1}); };
        if (media.matches) return finish();
        const duration = readMotionDuration(scope, '--duration-letter-reveal');
        timeline = gsap.timeline({onComplete:finish});
        for(const {node} of transforms)timeline.to(node,{x:0,y:0,scaleX:1,scaleY:1,duration,ease:'power2.inOut'},0);
        timeline.to(root,{autoAlpha:1,duration:duration/2,ease:'power1.out'},duration/2);
        if(document.hidden)timeline.pause();
      });
    },
    page(body, swap) {
      cancel(); if (dead) return Promise.resolve(false);
      return new Promise(resolve => {
        done = resolve; let replaced = false;
        const replace = () => { if(!replaced){replaced=true;swap();} };
        finishAction = () => { replace();gsap.set(body,{clearProps:'transform,opacity,visibility'}); };
        if(media.matches)return finish();
        const duration = readMotionDuration(scope,'--duration-letter-page');
        timeline = gsap.timeline({onComplete:finish}).to(body,{autoAlpha:0,x:-3,duration:duration/2,ease:'power1.in'}).call(replace).fromTo(body,{autoAlpha:0,x:3},{autoAlpha:1,x:0,duration:duration/2,ease:'power1.out'});
        if(document.hidden)timeline.pause();
      });
    },
    cancel,
    feedback(node,text) {
      feedback?.kill();node.textContent=text;gsap.set(node,{autoAlpha:1});
      const duration=readMotionDuration(scope,'--duration-letter-feedback');
      feedback=gsap.timeline({onComplete:()=>{node.textContent='';feedback=undefined;}}).to(node,{autoAlpha:0,duration:media.matches?0:duration/10},duration);
      if(document.hidden)feedback.pause();
    },
    destroy(){dead=true;cancel();feedback?.kill();feedback=undefined;events.abort();for(const[node,style]of original){if(style==null)node.removeAttribute('style');else node.setAttribute('style',style);}original.clear();},
  };
}
