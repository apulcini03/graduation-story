import { movementConfig } from '../../config/chapter-02.js';
export function createArcadeGameLoop({ movement, render, onSuspend, request = requestAnimationFrame, cancel = cancelAnimationFrame, suspensionGap = movementConfig.suspensionGap }) {
  let frame = null, previous, dead = false;
  function tick(time) {
    frame = null;
    if (dead) return;
    let elapsed = 0;
    if (previous !== undefined) {
      const delta = Math.max(0, time - previous);
      if (delta > suspensionGap) { if(onSuspend){previous = undefined;onSuspend();return;} previous=time;render(0);if(movement.isActive())frame=request(tick);return; }
      movement.advance(delta);
      elapsed = Math.min(delta, movementConfig.maxFrame);
    }
    previous = time;
    render(elapsed);
    if (movement.isActive()) frame = request(tick); else previous = undefined;
  }
  function stop() { if (frame !== null) cancel(frame); frame = null; previous = undefined; }
  return {
    wake() { if (!dead && frame === null && movement.isActive()) frame = request(tick); },
    stop,
    destroy() { dead = true; stop(); },
  };
}
