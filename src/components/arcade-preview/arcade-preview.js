import { createInventory } from '../inventory/inventory.js';
import { collectibleDefinitions, arcadeConfig } from '../../config/chapter-02.js';
import { createArcadeModel } from '../../chapters/chapter-02/arcade-model.js';
import { validateMap } from '../../chapters/chapter-02/arcade-map.js';
import { createArcadeRenderer } from '../../chapters/chapter-02/arcade-renderer.js';
import { createArcadeController } from '../../chapters/chapter-02/arcade-controller.js';
import '../../chapters/chapter-02/arcade.css';
const mounted = new WeakMap();
export function mountArcadePreview(root) {
  mounted.get(root)?.();
  const page = document.createElement('section'); page.className = 'arcade-preview';
  page.innerHTML = `<header><p class="chapter-label">CAPITOLO II</p><h1></h1><p>Seconda prova sperimentale</p></header>
    <div class="arcade-inventory-host"></div>
    <div class="arcade-board"><canvas role="img" aria-label="Mappa arcade, pareti blu e avatar dorato"></canvas></div>
    <output class="arcade-debug" aria-live="off"></output><p class="arcade-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="arcade-controls" role="group" aria-label="Direzioni di movimento">
      <button type="button" data-direction="UP" aria-label="Su">↑</button>
      <button type="button" data-direction="LEFT" aria-label="Sinistra">←</button>
      <button type="button" data-direction="DOWN" aria-label="Giù">↓</button>
      <button type="button" data-direction="RIGHT" aria-label="Destra">→</button>
    </div><button type="button" class="button button--secondary" data-arcade-reset>Ricomincia</button>`;
  page.querySelector('h1').textContent = arcadeConfig.title; root.replaceChildren(page);
  const model = createArcadeModel(arcadeConfig.map), stats = validateMap(arcadeConfig.map);
  const canvas = page.querySelector('canvas'), area = page.querySelector('.arcade-board');
  const renderer = createArcadeRenderer(canvas, arcadeConfig.map, arcadeConfig.tileSize);
  const inventory = createInventory(page.querySelector('.arcade-inventory-host'),collectibleDefinitions,page.querySelector('.arcade-feedback'));
  const controller = createArcadeController(page, { model, onReset: () => inventory.reset(), onEvent(event) { inventory.update(model.getSnapshot()); inventory.notify(event); }, resizeTarget: area, resize: () => renderer.resize(area), render(snapshot) {
    renderer.draw(snapshot); inventory.update(snapshot);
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
