import { gsap } from 'gsap';
import { drawCollectible, spriteColors, collectibleSpriteSize } from '../../chapters/chapter-02/arcade-sprites.js';
import { readMotionDuration } from '../../animations/motion.js';
import './pickup-overlay.css';
export function createPickupOverlay(screen, feedback) {
  const element = document.createElement('section');element.className='pickup-overlay';element.hidden=true;
  element.innerHTML='<div class="pickup-panel"><p class="pickup-label">OGGETTO RACCOLTO!</p><canvas aria-hidden="true"></canvas><p class="pickup-name"></p></div>';
  screen.append(element);
  const announcement=document.createElement('span');announcement.className='visually-hidden';feedback.replaceChildren(announcement);
  const canvas=element.querySelector('canvas'), name=element.querySelector('.pickup-name'), media=matchMedia('(prefers-reduced-motion: reduce)');
  canvas.width=canvas.height=collectibleSpriteSize;
  let timeline, dead=false;
  const cancel=()=>{timeline?.kill();timeline=undefined;element.hidden=true;gsap.set([element,canvas],{clearProps:'all'});announcement.textContent='';};
  const onMedia=event=>{if(event.matches&&timeline){gsap.killTweensOf([element,canvas]);gsap.set(element,{autoAlpha:1});gsap.set(canvas,{scale:1});}};
  media.addEventListener('change',onMedia);
  return {
    announce(message) { if(!dead) announcement.textContent=message; },
    show(item, done) {
      if(dead)return;cancel();name.textContent=item.name;element.dataset.itemId=item.id;
      const context=canvas.getContext('2d');context.clearRect(0,0,canvas.width,canvas.height);context.imageSmoothingEnabled=false;drawCollectible(context,item.sprite,0,0,spriteColors(canvas),collectibleSpriteSize);
      element.hidden=false;announcement.textContent=`${item.name} raccolto.`;
      const enter=readMotionDuration(element,'--duration-pickup-enter'),hold=readMotionDuration(element,'--duration-pickup-hold'),exit=readMotionDuration(element,'--duration-pickup-exit');
      timeline=gsap.timeline();
      const finish=()=>{element.hidden=true;timeline=undefined;if(!dead)done();};
      if(media.matches){gsap.set(element,{autoAlpha:1});timeline.to({},{duration:enter+hold+exit});}
      else timeline.fromTo(element,{autoAlpha:0},{autoAlpha:1,duration:enter,ease:'power1.out'},0).fromTo(canvas,{scale:.9},{scale:1,duration:enter,ease:'power1.out'},0).to(element,{autoAlpha:0,duration:exit},enter+hold);
      timeline.call(finish,[],enter+hold+exit);
    },
    suspend(){timeline?.pause();element.hidden=true;},
    resume(){if(!dead){element.hidden=false;timeline?.resume();}},
    cancel,
    destroy(){dead=true;cancel();media.removeEventListener('change',onMedia);element.remove();announcement.remove();},
  };
}
