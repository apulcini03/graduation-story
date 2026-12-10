import { gsap } from 'gsap';
import { drawCollectible, spriteColors, collectibleSpriteSize } from '../../chapters/chapter-02/arcade-sprites.js';
import { readMotionDuration } from '../../animations/motion.js';
import './inventory.css';
export function createInventory(host, definitions, feedback, {announce=true, completionMessage='Raccolta completata — Obiettivo finale disponibile nello STEP 10.5.'} = {}) {
  const element = document.createElement('div'); element.className = 'arcade-inventory';
  const list = document.createElement('ul'); list.setAttribute('aria-label','Inventario');
  const slots = new Map(), media = matchMedia('(prefers-reduced-motion: reduce)');
  for (const item of definitions) {
    const slot = document.createElement('li'); slot.dataset.itemId = item.id;
    if (item.initial) {
      const canvas = document.createElement('canvas'); canvas.width=collectibleSpriteSize; canvas.height=collectibleSpriteSize; canvas.setAttribute('aria-hidden','true');slot.append(canvas);
    } else { const lock=document.createElement('span');lock.className='inventory-lock';lock.textContent='?';lock.setAttribute('aria-hidden','true');slot.append(lock); }
    const mark=document.createElement('span');mark.className='inventory-mark';mark.setAttribute('aria-hidden','true');slot.append(mark);
    slots.set(item.id,slot);list.append(slot);
  }
  const counter=document.createElement('p');counter.className='inventory-counter';element.append(list,counter);host.replaceChildren(element);
  const colors=spriteColors(element);
  for(const item of definitions.filter(item=>item.initial)) drawCollectible(slots.get(item.id).querySelector('canvas').getContext('2d'),item.sprite,0,0,colors,collectibleSpriteSize);
  let timeline, names=[], complete=false, dead=false;
  const clearMotion = () => { timeline?.kill();timeline=undefined;gsap.set([...slots.values()],{clearProps:'transform'}); };
  const onMedia = event => { if(event.matches) { gsap.killTweensOf([...slots.values()]); gsap.set([...slots.values()],{clearProps:'transform'}); } };
  media.addEventListener('change',onMedia);
  function update(snapshot) {
    const final = snapshot.inventory.find(item => !item.initial), slot = slots.get(final.id);
    if (final.state === 'LOCKED') {
      slot.querySelector('canvas')?.remove(); slot.querySelector('.inventory-lock').hidden = false;
    } else {
      slot.querySelector('.inventory-lock').hidden = true;
      if (!slot.querySelector('canvas')) {
        const canvas = document.createElement('canvas');canvas.width=canvas.height=collectibleSpriteSize;canvas.setAttribute('aria-hidden','true');slot.prepend(canvas);
        drawCollectible(canvas.getContext('2d'), final.sprite, 0, 0, colors, collectibleSpriteSize);
      }
    }
    for(const item of snapshot.inventory) {
      const slot=slots.get(item.id);slot.dataset.state=item.state;
      slot.setAttribute('aria-label',`${item.name}: ${item.state==='LOCKED'?'bloccato':item.state==='AVAILABLE'?'sbloccato, da raccogliere':item.collected?'raccolto':'da raccogliere'}`);
      slot.querySelector('.inventory-mark').textContent=item.collected?'✓':item.state==='AVAILABLE'?'!':'';
    }
    const target=snapshot.collectionTarget??3;
    counter.textContent=`${snapshot.collectedCount}/${target}`;counter.setAttribute('aria-label',`${snapshot.collectedCount} oggetti raccolti su ${target}`);
  }
  function notify(event) {
    if(dead) return;
    if(event.type==='final-unlocked') {clearMotion();names=[];return;}
    if(event.type==='initial-collection-complete') {
      complete=true;return;
    }
    if(event.type!=='collected') return;
    names.push(event.item.name);clearMotion();if(announce)feedback.textContent=`Raccolto: ${names.join(', ')}.`;
    timeline=gsap.timeline();
    if(!media.matches) timeline.fromTo(slots.get(event.item.id),{scale:1.08},{scale:1,duration:readMotionDuration(element,'--duration-arcade-collect'),ease:'power1.out'});
    timeline.call(()=>{if(!dead){names=[];if(announce)feedback.textContent=complete?completionMessage:'';}},[],readMotionDuration(element,'--duration-arcade-feedback'));
  }
  return { update, notify, reset(){clearMotion();names=[];complete=false;if(announce)feedback.textContent='';}, destroy(){dead=true;clearMotion();media.removeEventListener('change',onMedia);element.remove();} };
}
