export const CONCLUSIONS_STATES = Object.freeze({ INTRODUCTION: 'INTRODUCTION', ENVELOPE_CLOSED: 'ENVELOPE_CLOSED', ENVELOPE_OPENING: 'ENVELOPE_OPENING', LETTER_READY: 'LETTER_READY' });

/** Presentation only: no progress, storage, narrative completion or letter contents. */
export function createConclusionsModel() {
  const S = CONCLUSIONS_STATES;
  let state = S.INTRODUCTION, dead = false;
  function change(from, to) {
    if (dead || !from.includes(state)) return false;
    state = to; return true;
  }
  return {
    getSnapshot: () => Object.freeze({ state }),
    envelope: () => change([S.INTRODUCTION, S.ENVELOPE_CLOSED], S.ENVELOPE_CLOSED),
    open: () => change([S.ENVELOPE_CLOSED], S.ENVELOPE_OPENING),
    ready: () => change([S.ENVELOPE_OPENING], S.LETTER_READY),
    restoreLetter: () => change([S.ENVELOPE_CLOSED], S.LETTER_READY),
    close: () => change([S.ENVELOPE_CLOSED, S.ENVELOPE_OPENING, S.LETTER_READY], S.ENVELOPE_CLOSED),
    reset: () => change(Object.values(S), S.INTRODUCTION),
    destroy() { dead = true; },
  };
}
