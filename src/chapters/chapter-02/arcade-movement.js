import { DIRECTIONS } from './arcade-map.js';
import { movementConfig } from '../../config/chapter-02.js';
// Pure temporal driver. The existing model is the sole authority for collisions/collection.
export function createArcadeMovement(model, config = movementConfig) {
  config = { ...movementConfig, ...config };
  if (!Number.isFinite(config.tileDuration) || !Number.isFinite(config.maxFrame) || !(config.tileDuration > 0) || !(config.maxFrame > 0)) throw Error('Tempi movimento non validi');
  let current = null, requested = null, segment = null, paused = false, dead = false, stopAfterArrival = false, pickup = false;
  function plan() {
    if (pickup || paused || dead || model.isCompleted() || segment || stopAfterArrival) return;
    if (requested && model.canMove(requested)) { current = requested; requested = null; }
    if (!current || !model.canMove(current)) { current = null; return; }
    const from = model.getSnapshot().position, delta = DIRECTIONS[current];
    segment = { from, to: { x: from.x + delta.x, y: from.y + delta.y }, direction: current, elapsed: 0 };
  }
  const unsubscribe = model.subscribe(event => {
    if (dead) return;
    if (model.isCompleted()) {
      segment = current = requested = null; stopAfterArrival = pickup = paused = false;
    } else if (config.stopOnPickup && event.type === 'collected' && event.item.initial) {
      segment = current = requested = null; stopAfterArrival = false; pickup = true;
    }
  });
  return {
    finishPickup() { if (!dead && !model.isCompleted()) { pickup = false; current = requested = segment = null; } },
    request(direction) {
      if (dead || model.isCompleted() || pickup || paused || !Object.prototype.hasOwnProperty.call(DIRECTIONS, direction)) return false;
      if (segment?.elapsed === 0) segment = null;
      requested = direction; stopAfterArrival = false; plan(); return true;
    },
    advance(milliseconds) {
      if (dead || model.isCompleted() || pickup || paused || !Number.isFinite(milliseconds) || milliseconds <= 0) return;
      let remaining = Math.min(milliseconds, config.maxFrame); plan();
      while (segment && remaining > 0) {
        const consumed = Math.min(remaining, config.tileDuration - segment.elapsed);
        segment.elapsed += consumed; remaining -= consumed;
        if (segment.elapsed >= config.tileDuration - 1e-8) {
          const direction = segment.direction;
          segment = null;
          // Atomic arrival: move increments the cell and collects, once, at this boundary.
          if (!model.move(direction)) { current = null; break; }
          if (pickup || model.isCompleted()) break;
          if (stopAfterArrival) { current = null; stopAfterArrival = false; break; }
          plan();
        }
      }
    },
    getSnapshot(reduced = false) {
      const logical = model.getSnapshot().position;
      const progress = segment ? segment.elapsed / config.tileDuration : 0;
      const visual = segment && !reduced ? {
        x: segment.from.x + (segment.to.x - segment.from.x) * progress,
        y: segment.from.y + (segment.to.y - segment.from.y) * progress,
      } : logical;
      return { current: segment?.direction ?? current, requested, logical: { ...logical }, visual: { ...visual }, moving: !!segment, paused, pickup, mode: model.isCompleted() ? 'COMPLETED' : paused ? 'PAUSED' : pickup ? 'PICKUP_REVEAL' : 'PLAYING', progress };
    },
    isActive: () => !dead && !model.isCompleted() && !pickup && !paused && !!segment,
    pause() { if (dead || model.isCompleted() || paused) return false; paused = true; return true; },
    resume() { if (dead || model.isCompleted() || !paused) return false; paused = false; requested = null; current = null; stopAfterArrival = !!segment; return true; },
    reset() { if (dead) return; current = requested = segment = null; paused = stopAfterArrival = pickup = false; },
    destroy() { dead = true; unsubscribe(); current = requested = segment = null; },
  };
}
