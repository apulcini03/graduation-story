const keys = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT' };
export function createArcadeInput(root, requestDirection) {
  const events = new AbortController(), pointers = new Map();
  const options = { signal: events.signal };
  function clear() { for (const button of pointers.values()) button.classList.remove('is-pressed'); pointers.clear(); }
  root.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-direction]');
    if (!button || button.disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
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
    if (button && !button.disabled && event.detail === 0) requestDirection(button.dataset.direction);
  }, options);
  root.addEventListener('keydown', event => {
    if(event.repeat && ['Enter',' '].includes(event.key) && event.target.closest('[data-direction]')) { event.preventDefault(); return; }
    if (event.target.closest('input,textarea,select,[contenteditable]') || event.altKey || event.ctrlKey || event.metaKey || !keys[event.key]) return;
    event.preventDefault(); if (!event.repeat) requestDirection(keys[event.key]);
  }, options);
  return { clear, destroy() { clear(); events.abort(); } };
}
