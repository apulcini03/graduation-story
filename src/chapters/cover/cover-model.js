export const COVER_STATES = Object.freeze({ EDITING: 'EDITING', ANIMATING: 'ANIMATING', COMPLETED: 'COMPLETED', OPENING: 'OPENING', OPENED: 'OPENED' });
export const CANDIDATE_MAX_LENGTH = 100;

export function validateCover({ candidate = '', studentId = '' } = {}) {
  const values = { candidate: candidate.trim(), studentId: studentId.trim() };
  const errors = { candidate: '', studentId: '' };
  if (!values.candidate) errors.candidate = 'Inserisci il nome.';
  else if (values.candidate.length > CANDIDATE_MAX_LENGTH) errors.candidate = `Massimo ${CANDIDATE_MAX_LENGTH} caratteri.`;
  else if (!/\p{L}/u.test(values.candidate) || /[\p{Cc}\p{Cf}]/u.test(values.candidate)) errors.candidate = 'Usa un nome valido.';

  if (!values.studentId) errors.studentId = 'Inserisci la matricola.';
  else if (!/^[0-9]+$/.test(values.studentId)) errors.studentId = 'Usa solo cifre.';

  return { values, errors, valid: !errors.candidate && !errors.studentId };
}

/** Stato per singola copertina: nessuna scrittura fuori dalla memoria del componente. */
export function createCoverModel() {
  let state = COVER_STATES.EDITING;
  let values = { candidate: '', studentId: '' };
  const snapshot = () => ({ state, ...validateCover(values), values: { ...values } });
  return {
    getSnapshot: snapshot,
    update(next) {
      if (state === COVER_STATES.EDITING) values = { ...values, ...next };
      return snapshot();
    },
    beginCompletion() {
      const result = validateCover(values);
      if (state === COVER_STATES.EDITING && result.valid) {
        values = result.values;
        state = COVER_STATES.ANIMATING;
      }
      return snapshot();
    },
    complete() {
      if (state === COVER_STATES.ANIMATING) state = COVER_STATES.COMPLETED;
      return snapshot();
    },
    edit() {
      if (state === COVER_STATES.COMPLETED) state = COVER_STATES.EDITING;
      return snapshot();
    },
    cancelCompletion() {
      if (state === COVER_STATES.ANIMATING) state = COVER_STATES.EDITING;
      return snapshot();
    },
    beginOpening() {
      if (state === COVER_STATES.COMPLETED) state = COVER_STATES.OPENING;
      return snapshot();
    },
    opened() {
      if (state === COVER_STATES.OPENING) state = COVER_STATES.OPENED;
      return snapshot();
    },
    cancelOpening() {
      if (state === COVER_STATES.OPENING) state = COVER_STATES.COMPLETED;
      return snapshot();
    },
  };
}
