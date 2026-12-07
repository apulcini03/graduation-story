const keys = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
export function createArcadeController(root, { model, render, resize, resizeTarget = root, onEvent = () => {}, onReset = () => {} }) {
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
