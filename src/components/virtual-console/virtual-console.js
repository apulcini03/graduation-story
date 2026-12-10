import './virtual-console.css';
export function createVirtualConsole(content) {
  const element=document.createElement('section');element.className='arcade-preview virtual-console';
  element.innerHTML=`<header><p class="console-brand"><span aria-hidden="true" class="console-led"></span><span data-copy="brand"></span></p><h1 data-copy="title"></h1></header>
    <div class="console-screen"><div class="arcade-board"><canvas role="img" aria-label="Mappa arcade, pareti blu e personaggio"></canvas></div>
      <section class="console-pause" hidden aria-labelledby="pause-title"><h2 id="pause-title" data-copy="paused"></h2><button type="button" class="button button--primary" data-arcade-resume data-copy="resume"></button></section>
    </div>
    <p class="arcade-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
    <section class="console-inventory"><p data-copy="inventory"></p><div class="arcade-inventory-host"></div></section>
    <div class="console-actions"><div class="arcade-controls" role="group" aria-label="Direzioni di movimento">
      <button type="button" data-direction="UP" aria-label="Su">↑</button><button type="button" data-direction="LEFT" aria-label="Sinistra">←</button><span class="dpad-center" aria-hidden="true"></span><button type="button" data-direction="DOWN" aria-label="Giù">↓</button><button type="button" data-direction="RIGHT" aria-label="Destra">→</button>
    </div><button type="button" class="console-pause-button" data-arcade-pause data-copy="pause"></button></div>
    <footer><span data-copy="edition"></span><span class="console-speaker" aria-hidden="true"></span></footer>`;
  for(const node of element.querySelectorAll('[data-copy]'))node.textContent=content[node.dataset.copy];
  const overlay=element.querySelector('.console-pause'),resume=element.querySelector('[data-arcade-resume]'),pause=element.querySelector('[data-arcade-pause]');
  let focusBeforePickup;
  const lock=()=>{for(const button of element.querySelectorAll('[data-direction], [data-arcade-pause]'))button.disabled=element.dataset.paused==='true'||element.dataset.pickup==='true'||element.dataset.completed==='true';};
  return {element,setCompleted(value){element.dataset.completed=String(value);lock();},setPickup(active){
    if(active && element.dataset.pickup!=='true')focusBeforePickup=element.contains(document.activeElement)?document.activeElement:null;
    element.dataset.pickup=String(active);lock();
    if(!active && focusBeforePickup && document.hasFocus() && document.activeElement===document.body && !focusBeforePickup.disabled)focusBeforePickup.focus({preventScroll:true});
  },setPaused(paused){
    overlay.hidden=!paused;
    element.dataset.paused=String(paused);lock();
    element.dataset.paused=String(paused);
    if(paused){if(document.visibilityState==='visible'&&document.hasFocus())resume.focus({preventScroll:true});}
    else if(overlay.contains(document.activeElement))pause.focus({preventScroll:true});
  }};
}
