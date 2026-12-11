export const PRESENTATION = Object.freeze({
  GAMEPLAY: 'GAMEPLAY',
  VICTORY_ANIMATION: 'VICTORY_ANIMATION',
  VICTORY_READY: 'VICTORY_READY',
  RETURN_TRANSITION: 'RETURN_TRANSITION',
  CHAPTER_RESULTS: 'CHAPTER_RESULTS',
});

/** Narrative state only. The arcade model remains the authority for COMPLETED. */
export function createArcadePresentation(isCompleted) {
  let state = PRESENTATION.GAMEPLAY;
  let emitted = false;
  let disposed = false;
  function advance(from, to) {
    if (disposed || !isCompleted() || state !== from) return false;
    state = to;
    return true;
  }
  return {
    getState: () => state,
    victory: () => advance(PRESENTATION.GAMEPLAY, PRESENTATION.VICTORY_ANIMATION),
    ready: () => advance(PRESENTATION.VICTORY_ANIMATION, PRESENTATION.VICTORY_READY),
    returnToThesis: () => advance(PRESENTATION.VICTORY_READY, PRESENTATION.RETURN_TRANSITION),
    results: () => advance(PRESENTATION.RETURN_TRANSITION, PRESENTATION.CHAPTER_RESULTS),
    restore(checkpoint) {
      if (disposed || !isCompleted() || state !== PRESENTATION.GAMEPLAY || !['VICTORY_READY','CHAPTER_RESULTS','COMPLETED'].includes(checkpoint)) return false;
      state = checkpoint === 'VICTORY_READY' ? PRESENTATION.VICTORY_READY : PRESENTATION.CHAPTER_RESULTS;
      emitted = checkpoint === 'COMPLETED'; return true;
    },
    completeChapter() {
      if (disposed || !isCompleted() || state !== PRESENTATION.CHAPTER_RESULTS || emitted) return false;
      emitted = true;
      return true;
    },
    reset() { if (!disposed) { state = PRESENTATION.GAMEPLAY; emitted = false; } },
    destroy() { disposed = true; },
  };
}
