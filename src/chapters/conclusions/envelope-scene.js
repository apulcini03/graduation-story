import { createConclusionsPage } from './conclusions-page.js';
import { createEnvelope } from './envelope.js';
import { createEnvelopeOpening } from '../../animations/envelope-opening.js';
import { letterControls } from '../../config/conclusions.js';

export function createEnvelopeScene(host, content, { model, previous, reset, development, copy, updateState, onLetterReady, onOpening, onClosed, restoredLetter = false }) {
  const page = createConclusionsPage(host, content);
  page.element.classList.add('conclusions-envelope');
  const text = document.createElement('p'); text.className = 'conclusions-envelope-note narrative-text'; text.textContent = content.text; text.dataset.conclusionsReveal = ''; page.content.append(text);
  const graphic = createEnvelope(page.content, content);
  const motion = createEnvelopeOpening(graphic);
  let dead = false, generation = 0, letter, restorePending = restoredLetter;
  const disposeLetter = () => { if(typeof letter==='function')letter();else letter?.destroy?.();letter=undefined; };
  const slot = document.createElement('div'); slot.className = 'envelope-action-slot'; page.controls.append(slot);
  const open = page.button(copy.open, start, 'open', true, slot);
  const repeat = development ? page.button(copy.repeat, replay, 'repeat', true, slot) : null;
  const back = page.button(copy.previous, previous, 'previous');
  if (development) page.button(copy.reset, reset, 'reset').classList.add('conclusions-primary');
  function update() {
    const state = model.getSnapshot().state;
    back.textContent = state === 'LETTER_READY' ? letterControls.introduction : copy.previous;
    open.hidden = state === 'LETTER_READY'; open.disabled = state !== 'ENVELOPE_CLOSED';
    if (repeat) repeat.hidden = state !== 'LETTER_READY';
    page.element.toggleAttribute('aria-busy', state === 'ENVELOPE_OPENING');
    graphic.sheet.setAttribute('aria-hidden', String(state !== 'LETTER_READY'));
    graphic.sheet.toggleAttribute('inert', state !== 'LETTER_READY');
    if (state === 'LETTER_READY') { graphic.stage.removeAttribute('role'); graphic.stage.removeAttribute('aria-label'); }
    else { graphic.stage.setAttribute('role','img'); graphic.stage.setAttribute('aria-label',content.description); }
    updateState();
  }
  function start() {
    if (dead || page.element.dataset.revealState !== 'complete' || !model.open()) return false;
    const token = ++generation; update();onOpening?.();
    motion.play(() => {
      if (dead || token !== generation || !model.ready()) return;
      update();
      letter=onLetterReady?.({ host: graphic.letterHost, returnToEnvelope: closeLetter });
      if (!letter?.handlesFocus && document.hasFocus() && [open, page.element, document.body].includes(document.activeElement)) graphic.sheet.focus({ preventScroll: true });
    });
    return true;
  }
  function closeLetter() { if(dead)return;generation++;disposeLetter();graphic.resize();motion.cancel();model.close();update();onClosed?.();if(document.hasFocus())open.focus({preventScroll:true}); }
  function replay() { if (dead) return; closeLetter(); start(); }
  function deactivate() { generation++;letter?.deactivate?.();motion.cancel({ restore: false }); model.close(); updateState(); }
  let lastSize;
  const observer = new ResizeObserver(() => {
    if (dead) return;
    const box = graphic.stage.getBoundingClientRect(), size = `${box.width}:${box.height}`;
    if (!graphic.stage.isConnected || box.width <= 0 || box.height <= 0 || size === lastSize) return;
    const changed = lastSize !== undefined; lastSize = size;
    graphic.resize();
    if (changed) {
      if (motion.isRunning) motion.resize();
      else if (model.getSnapshot().state === 'ENVELOPE_CLOSED') motion.cancel();
    }
  });
  observer.observe(graphic.stage); update();
  const destroy = page.destroy;
  return { ...page, reveal: page.prepareReveal(), deactivate,
    activate() {
      if (dead || !restorePending) return;
      restorePending=false;
      if (!model.restoreLetter()) return;
      motion.restore();update();
      letter=onLetterReady?.({host:graphic.letterHost,returnToEnvelope:closeLetter,restored:true});
    },
    destroy() { dead = true; generation++; observer.disconnect();disposeLetter();motion.destroy(); destroy(); },
  };
}
