const keys = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
export function createArcadeInput(root, requestDirection) {
  const events = new AbortController(), pointers = new Map(), held = new Set(), ignored = new Set();
  let blocked = false;
  const options = { signal: events.signal };
  function clear() { for (const button of pointers.values()) button.classList.remove('is-pressed'); pointers.clear(); }
  root.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-direction]');
    if (blocked || !button || button.disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
    button.setPointerCapture(event.pointerId); pointers.set(event.pointerId, button);
    button.classList.add('is-pressed'); button.focus({ preventScroll: true }); requestDirection(button.dataset.direction);
  }, options);
  const release = event => {
    const button = pointers.get(event.pointerId); pointers.delete(event.pointerId);
    if (button && ![...pointers.values()].includes(button)) button.classList.remove('is-pressed');
  };
  for (const type of ['pointerup','pointercancel','lostpointercapture']) root.addEventListener(type, release, options);
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-direction]');
    // Native keyboard/assistive clicks have detail 0. Physical pointers were handled above.
    if (!blocked && !ignored.has('Enter') && !ignored.has(' ') && button && !button.disabled && event.detail === 0) requestDirection(button.dataset.direction);
  }, options);
  const keyboardScope = root.ownerDocument?.defaultView || root;
  keyboardScope.addEventListener('keydown', event => {
    if (blocked && (root.contains?.(event.target) || event.target===root.ownerDocument?.body) && (keys[event.key] || (['Enter',' '].includes(event.key) && (event.target===root.ownerDocument?.body || event.target.closest?.('[data-direction]')))) && !event.target.closest?.('input,textarea,select,[contenteditable]')) event.preventDefault();
    if (blocked || root.contains?.(event.target)) { held.add(event.key); if (blocked) ignored.add(event.key); }
  }, { ...options, capture: true });
  keyboardScope.addEventListener('keyup', event => {
    if (ignored.has(event.key) && event.target.closest?.('[data-direction]')) event.preventDefault();
    held.delete(event.key); ignored.delete(event.key);
  }, { ...options, capture: true });
  root.addEventListener('keydown', event => {
    if (event.target.closest('input,textarea,select,[contenteditable]')) return;
    if (blocked || ignored.has(event.key)) { if (keys[event.key] || (['Enter',' '].includes(event.key) && event.target.closest('[data-direction]'))) event.preventDefault(); return; }
    held.add(event.key);
    if(event.repeat && ['Enter',' '].includes(event.key) && event.target.closest('[data-direction]')) { event.preventDefault(); return; }
    if (event.altKey || event.ctrlKey || event.metaKey || !keys[event.key]) return;
    event.preventDefault(); if (!event.repeat) requestDirection(keys[event.key]);
  }, options);
  return { clear, setBlocked(value) { blocked = value; if (value) { for(const key of held) ignored.add(key); clear(); } }, destroy() { clear(); held.clear(); ignored.clear(); events.abort(); } };
}
