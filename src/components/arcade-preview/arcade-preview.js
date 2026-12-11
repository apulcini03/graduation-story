import { createArcadeOutcome } from '../arcade-outcome/arcade-outcome.js';
import { createPickupOverlay } from '../pickup-overlay/pickup-overlay.js';
import { createVirtualConsole } from '../virtual-console/virtual-console.js';
import { createInventory } from '../inventory/inventory.js';
import { consoleContent, collectibleDefinitions, arcadeConfig, arcadeOutcomeContent, chapter02Results } from '../../config/chapter-02.js';
import { createArcadeModel } from '../../chapters/chapter-02/arcade-model.js';
import { validateMap } from '../../chapters/chapter-02/arcade-map.js';
import { createArcadeRenderer } from '../../chapters/chapter-02/arcade-renderer.js';
import { createContinuousArcadeController, createDiscreteArcadeController } from '../../chapters/chapter-02/arcade-controller.js';
import '../../chapters/chapter-02/arcade.css';
const mounted = new WeakMap();
export function mountArcadePreview(root, {onChapterComplete = () => {}} = {}) {
  mounted.get(root)?.();
  const ui=createVirtualConsole(consoleContent),page=ui.element;
  const params=new URLSearchParams(location.search),debug=params.get('debug')==='1',step=debug&&params.get('step')==='1';
  if(step)page.querySelector('[data-arcade-pause]').disabled=true;
  const output=document.createElement('output');output.className='arcade-debug';output.setAttribute('aria-live','off');output.hidden=!debug;page.append(output);
  const reset=document.createElement('button');reset.type='button';reset.className='button button--secondary';reset.dataset.arcadeReset='';reset.textContent=consoleContent.reset;page.append(reset);
  const experience=document.createElement('div');experience.className='arcade-experience';experience.append(page);
  root.replaceChildren(experience);
  const model = createArcadeModel(arcadeConfig.map), stats = validateMap(arcadeConfig.map);
  const canvas = page.querySelector('.arcade-board canvas'), area = page.querySelector('.arcade-board');
  let latest;
  const renderer = createArcadeRenderer(canvas, arcadeConfig.map, arcadeConfig.tileSize,()=>{if(latest)renderer.draw(latest[0],latest[1],latest[2],0,latest[4]);});
  const inventory = createInventory(page.querySelector('.arcade-inventory-host'),collectibleDefinitions,page.querySelector('.arcade-feedback'),step?undefined:{announce:false,completionMessage:consoleContent.complete});
  const pickupOverlay=step?undefined:createPickupOverlay(page.querySelector('.console-screen'),page.querySelector('.arcade-feedback'));
  const outcome=step?undefined:createArcadeOutcome(page.querySelector('.console-screen'),page.querySelector('.arcade-feedback'),arcadeOutcomeContent,message=>pickupOverlay.announce(message),busy=>{reset.disabled=busy;},{host:experience,consoleElement:page,resetControl:reset,isCompleted:()=>model.isCompleted(),onChapterComplete(event){
    experience.querySelector('[data-chapter-feedback]').textContent=chapter02Results.previewComplete;
    experience.dataset.chapterComplete='true';onChapterComplete(event);
  }});
  const createController=step?createDiscreteArcadeController:createContinuousArcadeController;
  const controller = createController(page, { pickupOverlay, onPickupLock: locked=>ui.setPickup(locked), onPause: paused=>ui.setPaused(paused), model, onVictory(snapshot) { ui.setCompleted(true);outcome?.showVictory(snapshot); }, onReset: () => {inventory.reset();renderer.reset();outcome?.reset();ui.setCompleted(false);delete experience.dataset.chapterComplete;}, onEvent(event) { inventory.update(model.getSnapshot()); inventory.notify(event);if(event.type==='final-unlocked')outcome?.showUnlocked(); }, resizeTarget: area, resize: () => renderer.resize(area), render(snapshot,motion,delta=0,reduced=false) {
    latest=[snapshot,motion?.visual,motion,delta,reduced];
    renderer.draw(...latest);
    if(debug){page.dataset.game=JSON.stringify({status:snapshot.status,final:snapshot.finalCollectible,pending:snapshot.finalEligible});}if(debug)page.dataset.motion=JSON.stringify(motion||null); inventory.update(snapshot);
    page.querySelector('output').textContent = `X ${snapshot.position.x} · Y ${snapshot.position.y} · ${snapshot.direction || '—'} · Mosse ${snapshot.moves} · Celle ${stats.reachable}`;
  } });
  // The same preview-only button moves to the result page. Avoid delegated double reset.
  const resetGame=event=>{event.stopPropagation();controller.reset();page.querySelector('[data-direction=UP]').focus({preventScroll:true});};
  if(!step)reset.addEventListener('click',resetGame);
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true; reset.removeEventListener('click',resetGame);controller.destroy(); renderer.destroy(); latest=null; inventory.destroy(); outcome?.destroy(); experience.remove();
    if (mounted.get(root) === dispose) mounted.delete(root);
  };
  mounted.set(root, dispose);
  return dispose;
}
