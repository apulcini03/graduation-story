import { personalLetter, letterControls as copy, validateLetter } from '../../config/conclusions.js';
import { letterBlocks, renderLetterFragments } from './letter-content.js';
import { paginateLetter, LetterSpaceError } from './letter-pagination.js';
import { createLetterModel } from './letter-model.js';
import { createLetterMeasurement } from './letter-measurement.js';
import { createLetterAnimation } from '../../animations/letter-animation.js';
import './personal-letter.css';

export function mountPersonalLetter(host, { config = personalLetter, model: sharedModel, onBack, onComplete, development = false, onPosition, instant = false } = {}) {
  validateLetter(config);
  const blocks = letterBlocks(config), model = sharedModel || createLetterModel(onComplete);
  const sheet = host.closest('.letter-sheet'), page = host.closest('.conclusions-page'), stage = host.closest('.letter-stage');
  const root = document.createElement('section'); root.className = 'personal-letter'; root.tabIndex = -1; root.setAttribute('role','region'); root.inert = true;
  const body = document.createElement('div'); body.className = 'letter-body';
  const controls = document.createElement('nav'); controls.className = 'letter-controls'; controls.setAttribute('aria-label','Pagine della lettera');
  const previous = document.createElement('button'), next = document.createElement('button');
  for(const button of [previous,next]){button.type='button';button.className='button button--text';}
  previous.dataset.letterPrevious='';next.dataset.letterNext='';controls.append(previous,next);
  const number=document.createElement('p');number.className='letter-number';
  const status=document.createElement('p');status.className='letter-feedback';status.setAttribute('role','status');
  root.append(body,controls,number,status);host.replaceChildren(root);
  const type=config.typography||{};
  if(type.fontSize)root.style.setProperty('--letter-font-size',type.fontSize);
  if(type.lineHeight)root.style.setProperty('--letter-line-height',type.lineHeight);
  if(type.paragraphGap)root.style.setProperty('--letter-paragraph-gap',type.paragraphGap);
  const events=new AbortController(), motion=createLetterAnimation(root), measurement=createLetterMeasurement(root,body,blocks);
  let dead=false, deactivated=false, fontsReady=false, generation=0, scheduled=0, focusFrame=0, yieldFrame=0, yieldDone, lastKey='', entry=!instant, focusPending=true;
  const targets=[page.querySelector('.inside-page__content'),page.querySelector('.conclusions-controls'),sheet,...page.querySelectorAll('.inside-page__label,.inside-page__divider,h1,.conclusions-envelope-note,.conclusions-controls button')].filter(node=>node.getClientRects().length);
  motion.prepare(root,targets,()=>page.classList.add('letter-reading'));
  function releaseYield(){cancelAnimationFrame(yieldFrame);yieldFrame=0;const done=yieldDone;yieldDone=undefined;done?.();}
  function updateControls(){
    const snapshot=model.getSnapshot(),locked=snapshot.busy||root.inert;
    previous.textContent=copy.previous;previous.setAttribute('aria-label',snapshot.index===0?'Torna alla busta':'Pagina precedente');
    previous.disabled=locked;next.disabled=locked||snapshot.completed&&snapshot.index===snapshot.pages.length-1;
    next.textContent=snapshot.index===snapshot.pages.length-1?copy.finish:copy.next;
    number.textContent=`Pagina ${snapshot.index+1} di ${snapshot.pages.length}`;
    root.setAttribute('aria-label',`Lettera, ${number.textContent.toLowerCase()}`);
    root.dataset.page=String(snapshot.index+1);root.dataset.total=String(snapshot.pages.length);
  }
  function render(){renderLetterFragments(body,model.getPage(),blocks);updateControls();}
  function focus(){
    const active=document.activeElement;
    if(document.hasFocus()&&!deactivated&&!(active.closest('.conclusions-controls')&&!active.hidden&&!active.disabled))root.focus({preventScroll:true});
    return document.activeElement===root;
  }
  async function turn(delta){
    if(dead||deactivated||root.inert)return;
    const target=model.begin(delta);if(target==null)return;
    const token=generation;root.inert=true;root.setAttribute('aria-busy','true');updateControls();
    const ok=await motion.page(body,()=>{model.commit(target);render();});
    if(dead||token!==generation||!ok)return;
    model.finish();root.inert=false;root.removeAttribute('aria-busy');updateControls();focus();onPosition?.(model.getSnapshot().anchor);
  }
  previous.addEventListener('click',()=>{if(root.inert||dead)return;if(model.getSnapshot().index===0)onBack?.();else turn(-1);},{signal:events.signal});
  next.addEventListener('click',()=>{
    if(root.inert||dead)return;
    const state=model.getSnapshot();
    if(state.index<state.pages.length-1)turn(1);
    else if(model.complete()){updateControls();if(development)motion.feedback(status,copy.completed);}
  },{signal:events.signal});
  function signature(){const style=getComputedStyle(root);return [getComputedStyle(body).width,page.classList.contains('letter-accessible')?'accessible':body.clientHeight,style.fontSize,style.lineHeight,style.getPropertyValue('--letter-paragraph-gap'),page.classList.contains('letter-accessible')].join(':');}
  async function repaginate(){
    if(dead||deactivated||!fontsReady)return;
    const accessible=parseFloat(getComputedStyle(root).fontSize)>24;
    page.classList.toggle('letter-accessible',accessible);
    const key=signature();if(key===lastKey)return;
    lastKey=key;const token=++generation,wasFocused=root.contains(document.activeElement);releaseYield();
    if(!entry)motion.settle(root,body);
    root.inert=true;delete root.dataset.letterReady;root.setAttribute('aria-busy','true');model.finish();updateControls();
    measurement.prepare();
    const style=getComputedStyle(root),lineHeight=parseFloat(style.lineHeight),pages=[];
    const budget=accessible?lineHeight*8:body.clientHeight;
    try{
      const iterator=paginateLetter(blocks,{measure:fragments=>measurement.height(fragments),maxHeight:budget,lineHeight});
      for(const fragments of iterator){
        if(dead||token!==generation)return;
        pages.push(fragments);
        if(pages.length%8===0)await new Promise(resolve=>{yieldDone=resolve;yieldFrame=requestAnimationFrame(()=>{yieldFrame=0;yieldDone=undefined;resolve();});});
      }
    }catch(error){
      if(!(error instanceof LetterSpaceError))throw error;
      page.classList.add('letter-accessible');
      pages.splice(0,pages.length,blocks.map((block,index)=>({block:index,start:0,end:block.text.length})));
    }
    if(dead||token!==generation)return;
    model.setPages(pages);render();lastKey=signature();
    let entered=false;
    if(entry){entry=false;const ok=await motion.reveal(root);if(!ok||dead||token!==generation)return;entered=true;}
    motion.settle(root,body);root.inert=false;root.removeAttribute('aria-busy');updateControls();
    cancelAnimationFrame(focusFrame);
    let frames=0;
    const painted=()=>{
      focusFrame=0;if(dead||token!==generation)return;
      if(getComputedStyle(root).visibility!=='visible'&&frames++<8){focusFrame=requestAnimationFrame(painted);return;}
      if((focusPending||entered||wasFocused)&&focus())focusPending=false;
      root.dataset.letterReady='true';onPosition?.(model.getSnapshot().anchor);
    };
    focusFrame=requestAnimationFrame(painted);
  }
  function schedule(force=false){if(dead||deactivated||!fontsReady)return;if(force)lastKey='';if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;void repaginate();});}
  const observer=new ResizeObserver(()=>schedule());observer.observe(body);observer.observe(host);
  window.addEventListener('resize',()=>schedule(),{signal:events.signal});
  window.visualViewport?.addEventListener('resize',()=>schedule(),{signal:events.signal});
  document.fonts?.addEventListener('loadingdone',()=>{if(root.dataset.letterReady==='true')schedule(true);},{signal:events.signal});
  Promise.allSettled([document.fonts?.ready,document.fonts?.load('400 18px "Cormorant Garamond"'),document.fonts?.load('italic 400 20px "Cormorant Garamond"')]).then(()=>{if(dead||deactivated)return;fontsReady=true;void repaginate();});
  function deactivate(){deactivated=true;generation++;cancelAnimationFrame(scheduled);cancelAnimationFrame(focusFrame);scheduled=focusFrame=0;releaseYield();motion.cancel();model.finish();root.inert=true;}
  return {
    handlesFocus:true,
    deactivate,
    destroy(){if(dead)return;deactivate();dead=true;observer.disconnect();events.abort();measurement.destroy();motion.destroy();page.classList.remove('letter-reading','letter-accessible');root.remove();if(!sharedModel)model.destroy();},
  };
}
