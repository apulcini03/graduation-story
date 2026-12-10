// Pure coordinator. Rendering/timing belong to the injected overlay adapter.
export function createPickupReveal({ overlay, onState = () => {}, onFinish = () => {} }) {
  let state = 'IDLE', generation = 0, dead = false;
  const set = value => { state = value; onState(value); };
  return {
    getState: () => state,
    start(item) {
      if (dead || state !== 'IDLE') return false;
      const token = ++generation; set('PICKUP_REVEAL');
      overlay.show(item, () => {
        if (dead || token !== generation || state !== 'PICKUP_REVEAL') return;
        set('IDLE'); onFinish(item);
      });
      return true;
    },
    pause() { if (!dead && state === 'PICKUP_REVEAL') { overlay.suspend(); set('SUSPENDED'); } },
    resume() { if (!dead && state === 'SUSPENDED') { set('PICKUP_REVEAL'); overlay.resume(); } },
    reset() { if (dead) return; generation++; overlay.cancel(); set('IDLE'); },
    destroy() { if (dead) return; dead = true; generation++; overlay.destroy(); state = 'IDLE'; },
  };
}
