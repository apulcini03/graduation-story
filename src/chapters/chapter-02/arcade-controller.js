import { createPickupReveal } from './arcade-pickup.js';
import { createArcadeMovement } from './arcade-movement.js';
import { createArcadeGameLoop } from './arcade-game-loop.js';
import { createArcadeInput } from './arcade-input.js';
const keys = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
export function createDiscreteArcadeController(root, { model, render, resize, resizeTarget = root, onEvent = () => {}, onReset = () => {} }) {
  const events = new AbortController(); let dead = false;
  const unsubscribe = model.subscribe(onEvent);
  const refresh = () => { if (!dead) render(model.getSnapshot()); };
  const step = direction => { if (model.move(direction)) refresh(); };
  root.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (control?.dataset.direction) step(control.dataset.direction);
    if (control?.dataset.arcadeReset !== undefined) { model.reset(); onReset(); model.start(); refresh(); }
  }, { signal: events.signal });
  root.addEventListener('keydown', event => {
    if (!keys[event.key] || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) step(keys[event.key]);
  }, { signal: events.signal });
  const observer = new ResizeObserver(() => { if (!dead) { resize(); refresh(); } });
  observer.observe(resizeTarget); model.start(); resize(); refresh();
  return { destroy() { dead = true; events.abort(); observer.disconnect(); unsubscribe(); } };
}

export function createContinuousArcadeController(root, { model, render, resize, resizeTarget, onEvent = () => {}, onReset = () => {}, onPause = () => {}, pickupOverlay, onPickupLock = () => {}, onVictory = () => {} }) {
  const movement = createArcadeMovement(model,{stopOnPickup:!!pickupOverlay}), events = new AbortController();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let dead = false;
  const refresh = (delta=0) => { if (!dead) render(model.getSnapshot(),movement.getSnapshot(media.matches),typeof delta==='number'?delta:0,media.matches); };
  const loop = createArcadeGameLoop({ movement, render: refresh, onSuspend: () => pause() });
  const input = createArcadeInput(root, direction => { if (movement.request(direction)) { refresh(); loop.wake(); } });
  input.setBlocked(model.isCompleted());
  const pickup = pickupOverlay ? createPickupReveal({overlay:pickupOverlay,onState(state){const locked=state!=='IDLE';input.setBlocked(locked||model.isCompleted());onPickupLock(locked);},onFinish(item){movement.finishPickup();model.finishPickup(item.id);input.setBlocked(model.isCompleted());refresh();}}) : null;
  const unsubscribe = model.subscribe(event => {
    if (dead) return;
    onEvent(event); if (dead) return;
    if (event.type === 'collected' && event.item.initial && pickup) { loop.stop(); input.clear(); pickup.start(event.item); }
    if (event.type === 'victory' && model.isCompleted()) {
      loop.stop(); input.clear(); input.setBlocked(true); onPause(false); onVictory(model.getSnapshot()); refresh();
    } else if (event.type === 'final-unlocked') refresh();
  });
  function pause() { if (!model.isCompleted() && movement.pause()) { loop.stop(); input.clear(); input.setBlocked(true); pickup?.pause(); onPause(true); refresh(); } }
  function resume() { if (!model.isCompleted() && movement.resume()) { onPause(false); if(pickup?.getState()==='SUSPENDED')pickup.resume();else input.setBlocked(false); refresh(); loop.wake(); } }
  function reset() { loop.stop(); input.clear(); pickup?.reset(); input.setBlocked(false); movement.reset(); model.reset(); model.start(); onReset(); onPause(false); refresh(); }
  root.addEventListener('click', event => {
    if (event.target.closest('[data-arcade-pause]')) pause();
    if (event.target.closest('[data-arcade-resume]')) resume();
    if (event.target.closest('[data-arcade-reset]')) reset();
  }, { signal: events.signal });
  document.addEventListener('freeze', pause, { signal: events.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal: events.signal });
  window.addEventListener('blur', pause, { signal: events.signal });
  window.addEventListener('pagehide', pause, { signal: events.signal });
  root.addEventListener('focusout', event => { if (event.relatedTarget && !root.contains(event.relatedTarget)) pause(); }, { signal: events.signal });
  const observer = new ResizeObserver(() => { if (!dead) { resize(); refresh(); } });
  observer.observe(resizeTarget); media.addEventListener('change', refresh);
  model.start(); resize(); refresh();
  return { pause, resume, reset, destroy() { dead = true; loop.destroy(); movement.destroy(); pickup?.destroy(); input.destroy(); events.abort(); observer.disconnect(); media.removeEventListener('change',refresh); unsubscribe(); } };
}

export { createContinuousArcadeController as createArcadeController };
