import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoverModel, COVER_STATES } from '../src/chapters/cover/cover-model.js';

const values = { candidate: 'Nome Composto d’Esempio', studentId: '000123' };
function completed() {
  const model = createCoverModel();
  model.update(values);
  model.beginCompletion();
  model.complete();
  return model;
}

test('Apertura consentita soltanto dopo COMPLETED, senza saltare la firma', () => {
  const model = createCoverModel();
  assert.equal(model.beginOpening().state, COVER_STATES.EDITING);
  assert.equal(model.opened().state, COVER_STATES.EDITING);
  model.update(values);
  model.beginCompletion();
  assert.equal(model.beginOpening().state, COVER_STATES.ANIMATING);
  assert.equal(model.opened().state, COVER_STATES.ANIMATING);
  model.complete();
  assert.equal(model.opened().state, COVER_STATES.COMPLETED);
  assert.equal(model.beginOpening().state, COVER_STATES.OPENING);
  assert.equal(model.opened().state, COVER_STATES.OPENED);
});

test('OPENING blocca modifica, submit ripetuti e mutazione dei dati', () => {
  const model = completed();
  model.beginOpening();
  for (const action of [() => model.beginOpening(), () => model.edit(), () => model.complete(),
    () => model.beginCompletion(), () => model.update({ candidate: 'Mutazione', studentId: '9' })]) {
    assert.equal(action().state, COVER_STATES.OPENING);
    assert.deepEqual(model.getSnapshot().values, values);
  }
});

test('OPENED è terminale per questo step, conserva i dati e non consente nuove aperture', () => {
  const model = completed();
  model.beginOpening();
  model.opened();
  for (const action of [() => model.beginOpening(), () => model.cancelOpening(), () => model.edit(),
    () => model.update({ candidate: 'Mutazione' }), () => model.cancelCompletion()]) {
    assert.equal(action().state, COVER_STATES.OPENED);
    assert.deepEqual(model.getSnapshot().values, values);
  }
});

test('Annullare OPENING ripristina COMPLETED, consentendo modifica o un nuovo avvio', () => {
  const model = completed();
  model.beginOpening();
  assert.equal(model.cancelOpening().state, COVER_STATES.COMPLETED);
  assert.deepEqual(model.edit().values, values);
  model.beginCompletion();
  model.complete();
  assert.equal(model.beginOpening().state, COVER_STATES.OPENING);
});
