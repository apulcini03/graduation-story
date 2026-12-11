import { createArcadeOutcome } from '../../components/arcade-outcome/arcade-outcome.js';
import { createPickupOverlay } from '../../components/pickup-overlay/pickup-overlay.js';
import { createVirtualConsole } from '../../components/virtual-console/virtual-console.js';
import { createInventory } from '../../components/inventory/inventory.js';
import { consoleContent, collectibleDefinitions, arcadeConfig, arcadeOutcomeContent, chapter02Results, chapterIndexContent } from '../../config/chapter-02.js';
import { createArcadeModel } from './arcade-model.js';
import { validateMap } from './arcade-map.js';
import { createArcadeRenderer } from './arcade-renderer.js';
import { createContinuousArcadeController, createDiscreteArcadeController } from './arcade-controller.js';
import { isCompletedArcadeCheckpoint } from './chapter-02-checkpoint.js';
import { createArcadeEntryReveal } from '../../animations/arcade-entry-animation.js';
import { createChapterIndex } from './chapter-index.js';
import './arcade.css';
import './chapter-02.css';

/** Shared chapter implementation. Development controls are never created by the story. */
export function createArcadeExperience(root, options = {}) {
  const development = import.meta.env.DEV && options.development === true;
  const params = development ? new URLSearchParams(location.search) : null;
  const debug = development && params.get('debug') === '1', step = debug && params.get('step') === '1';
  const checkpoint = development ? 'GAMEPLAY' : options.checkpoint || 'GAMEPLAY';
  const ui = createVirtualConsole(consoleContent), page = ui.element;
  const experience = document.createElement('div'); experience.className = 'arcade-experience'; experience.tabIndex = -1;
  const background = document.createElement('div'); background.className = 'arcade-entry-background'; background.setAttribute('aria-hidden', 'true');
  experience.append(background, page); root.append(experience);
  const events = new AbortController();
  let disposed = false, arcadeDisposed = false, activated = false, latest, controller, index;
  let output;
  if (development) {
    output = document.createElement('output'); output.className = 'arcade-debug'; output.setAttribute('aria-live', 'off'); output.hidden = !debug; page.append(output);
  }
  const secondary = document.createElement('button'); secondary.type = 'button'; secondary.className = 'button button--secondary';
  if (development) { secondary.dataset.arcadeReset = ''; secondary.textContent = consoleContent.reset; }
  else { secondary.dataset.arcadeBack = ''; secondary.textContent = chapterIndexContent.back; }
  page.append(secondary);
  const model = createArcadeModel(arcadeConfig.map), stats = debug ? validateMap(arcadeConfig.map) : null;
  if (isCompletedArcadeCheckpoint(checkpoint)) model.restoreCompleted(checkpoint);
  const canvas = page.querySelector('.arcade-board canvas'), area = page.querySelector('.arcade-board');
  const renderer = createArcadeRenderer(canvas, arcadeConfig.map, arcadeConfig.tileSize, () => { if (!arcadeDisposed && latest) renderer.draw(latest[0], latest[1], latest[2], 0, latest[4]); });
  const inventory = createInventory(page.querySelector('.arcade-inventory-host'), collectibleDefinitions, page.querySelector('.arcade-feedback'), step ? { completionMessage: 'Raccolta completata — Obiettivo finale disponibile nello STEP 10.5.' } : { announce: false, completionMessage: consoleContent.complete });
  const pickupOverlay = step ? undefined : createPickupOverlay(page.querySelector('.console-screen'), page.querySelector('.arcade-feedback'));
  function saveCheckpoint(value) { if (!disposed && !arcadeDisposed) options.onCheckpoint?.(value); }
  const outcome = step ? undefined : createArcadeOutcome(page.querySelector('.console-screen'), page.querySelector('.arcade-feedback'), arcadeOutcomeContent, message => pickupOverlay.announce(message), busy => { secondary.disabled = development && busy; }, {
    host: experience, consoleElement: page, resetControl: secondary, isCompleted: () => model.isCompleted(),
    onCheckpoint: saveCheckpoint,
    onShowIndex: development ? undefined : showIndex,
    onChapterComplete(event) {
      if (disposed || arcadeDisposed) return;
      if (development) {
        experience.querySelector('[data-chapter-feedback]').textContent = chapter02Results.previewComplete;
        experience.dataset.chapterComplete = 'true'; options.onChapterComplete?.(event);
      } else if (options.onChapterComplete?.(event) !== false) showIndex();
    },
  });
  const entry = options.deferStart && !isCompletedArcadeCheckpoint(checkpoint) ? createArcadeEntryReveal(experience, background, page) : undefined;
  function render(snapshot, motion, delta = 0, reduced = false) {
    if (arcadeDisposed) return;
    latest = [snapshot, motion?.visual, motion, delta, reduced]; renderer.draw(...latest); inventory.update(snapshot);
    if (debug) {
      page.dataset.game = JSON.stringify({ status: snapshot.status, final: snapshot.finalCollectible, pending: snapshot.finalEligible });
      page.dataset.motion = JSON.stringify(motion || null);
      output.textContent = `X ${snapshot.position.x} · Y ${snapshot.position.y} · ${snapshot.direction || '—'} · Mosse ${snapshot.moves} · Celle ${stats.reachable}`;
    }
  }
  function startController() {
    if (controller || arcadeDisposed) return;
    controller = (step ? createDiscreteArcadeController : createContinuousArcadeController)(page, {
      model, pickupOverlay, onPickupLock: locked => ui.setPickup(locked), onPause: paused => ui.setPaused(paused),
      onVictory(snapshot) { ui.setCompleted(true); saveCheckpoint('VICTORY_READY'); outcome?.showVictory(snapshot); },
      onReset() { inventory.reset(); renderer.reset(); outcome?.reset(); ui.setCompleted(false); delete experience.dataset.chapterComplete; },
      onEvent(event) { inventory.update(model.getSnapshot()); inventory.notify(event); if (event.type === 'final-unlocked') outcome?.showUnlocked(); },
      resizeTarget: area, resize: () => renderer.resize(area), render,
    });
    if (step) page.querySelector('[data-arcade-pause]').disabled = true;
  }
  function disposeArcade() {
    if (arcadeDisposed) return;
    arcadeDisposed = true; events.abort(); controller?.destroy(); renderer.destroy(); latest = null; inventory.destroy(); outcome?.destroy(); entry?.destroy(); page.remove(); background.remove();
  }
  function showIndex() {
    if (disposed || index) return;
    if (!options.getChapters?.().some(chapter => chapter.id === 'chapter-02' && chapter.completed)) return;
    disposeArcade(); experience.dataset.view = 'index';
    experience.dataset.presentation = 'CHAPTER_RESULTS';
    index = createChapterIndex(experience, options.getChapters?.() || [], options.onSelectChapter || (() => {}));
    if (document.hasFocus()) index.heading.focus({ preventScroll: true });
  }
  secondary.addEventListener('click', event => {
    if (step || disposed || !activated) return;
    event.stopPropagation();
    if (development) { controller?.reset(); page.querySelector('[data-direction=UP]').focus({ preventScroll: true }); }
    else options.onBack?.();
  }, { signal: events.signal });
  ui.setCompleted(model.isCompleted()); renderer.resize(area); render(model.getSnapshot());
  if (options.deferStart) for (const button of page.querySelectorAll('[data-direction],[data-arcade-pause]')) button.disabled = true;
  function activate() {
    if (disposed || activated) return;
    activated = true;
    if (checkpoint === 'COMPLETED' && !options.consult) { showIndex(); return; }
    ui.setCompleted(model.isCompleted()); ui.setPickup(false); startController();
    if (isCompletedArcadeCheckpoint(checkpoint)) outcome.restore(model.getSnapshot(), checkpoint);
    else { saveCheckpoint('GAMEPLAY'); if (!development && document.hasFocus()) page.querySelector('[data-direction=UP]').focus({ preventScroll: true }); }
  }
  if (!options.deferStart) activate();
  return {
    element: experience, content: experience, ownsControls: true, reveal: entry,
    activate,
    deactivate() { controller?.pause(); },
    show(accessible) { experience.hidden = false; experience.toggleAttribute('inert', !accessible); },
    destroy() {
      if (disposed) return;
      disposed = true; events.abort(); disposeArcade(); index?.destroy(); experience.remove();
    },
  };
}
