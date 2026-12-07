import { createVirtualConsole } from '../virtual-console/virtual-console.js';
import { createInventory } from '../inventory/inventory.js';
import { consoleContent, collectibleDefinitions, arcadeConfig } from '../../config/chapter-02.js';
import { createArcadeModel } from '../../chapters/chapter-02/arcade-model.js';
import { validateMap } from '../../chapters/chapter-02/arcade-map.js';
import { createArcadeRenderer } from '../../chapters/chapter-02/arcade-renderer.js';
import { createContinuousArcadeController, createDiscreteArcadeController } from '../../chapters/chapter-02/arcade-controller.js';
import '../../chapters/chapter-02/arcade.css';
const mounted = new WeakMap();
export function mountArcadePreview(root) {
  mounted.get(root)?.();
  const ui=createVirtualConsole(consoleContent),page=ui.element;
  const params=new URLSearchParams(location.search),debug=params.get('debug')==='1',step=debug&&params.get('step')==='1';
  if(step)page.querySelector('[data-arcade-pause]').disabled=true;
  const output=document.createElement('output');output.className='arcade-debug';output.setAttribute('aria-live','off');output.hidden=!debug;page.append(output);
  const reset=document.createElement('button');reset.type='button';reset.className='button button--secondary';reset.dataset.arcadeReset='';reset.textContent=consoleContent.reset;page.append(reset);
  root.replaceChildren(page);
  const model = createArcadeModel(arcadeConfig.map), stats = validateMap(arcadeConfig.map);
  const canvas = page.querySelector('.arcade-board canvas'), area = page.querySelector('.arcade-board');
  const renderer = createArcadeRenderer(canvas, arcadeConfig.map, arcadeConfig.tileSize);
  const inventory = createInventory(page.querySelector('.arcade-inventory-host'),collectibleDefinitions,page.querySelector('.arcade-feedback'),step?undefined:{completionMessage:consoleContent.complete});
  const createController=step?createDiscreteArcadeController:createContinuousArcadeController;
  const controller = createController(page, { onPause: paused=>ui.setPaused(paused), model, onReset: () => inventory.reset(), onEvent(event) { inventory.update(model.getSnapshot()); inventory.notify(event); }, resizeTarget: area, resize: () => renderer.resize(area), render(snapshot,motion) {
    renderer.draw(snapshot,motion?.visual);
    if(debug)page.dataset.motion=JSON.stringify(motion||null); inventory.update(snapshot);
    page.querySelector('output').textContent = `X ${snapshot.position.x} · Y ${snapshot.position.y} · ${snapshot.direction || '—'} · Mosse ${snapshot.moves} · Celle ${stats.reachable}`;
  } });
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true; controller.destroy(); inventory.destroy(); page.remove();
    if (mounted.get(root) === dispose) mounted.delete(root);
  };
  mounted.set(root, dispose);
  return dispose;
}
