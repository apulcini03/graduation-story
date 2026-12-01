import test from 'node:test';
import assert from 'node:assert/strict';
import { COVER_STATES, CANDIDATE_MAX_LENGTH, createCoverModel, validateCover } from '../src/chapters/cover/cover-model.js';

const sample = { candidate: 'Nome di Esempio', studentId: '000123' };

test('La copertina nasce in EDITING, vuota e non completabile', () => {
  const result = createCoverModel().getSnapshot();
  assert.equal(result.state, COVER_STATES.EDITING);
  assert.equal(result.valid, false);
  assert.deepEqual(result.values, { candidate: '', studentId: '' });
});

test('Campi vuoti o composti da soli spazi producono due errori', () => {
  for (const values of [{}, { candidate: '   ', studentId: '  ' }]) {
    const result = validateCover(values);
    assert.equal(result.valid, false);
    assert.ok(result.errors.candidate);
    assert.ok(result.errors.studentId);
  }
});

test('Nomi composti, accentati, apostrofi e trattini non richiedono uno schema rigido', () => {
  for (const candidate of ['Ésempio d’Invenzione-Àlfa', "Nome D'Esempio", 'Nome Composto di Fantasia', 'É', 'E\u0301sempio']) {
    assert.equal(validateCover({ ...sample, candidate }).valid, true, candidate);
  }
});

test('Si rimuovono solo gli spazi esterni, preservando quelli interni e gli zeri', () => {
  const result = validateCover({ candidate: '  Nome  di Esempio  ', studentId: ' 000123 ' });
  assert.equal(result.valid, true);
  assert.deepEqual(result.values, { candidate: 'Nome  di Esempio', studentId: '000123' });
});

test('Il nome ha un limite ragionevole e non accetta caratteri di controllo o soli numeri', () => {
  assert.equal(validateCover({ ...sample, candidate: 'E'.repeat(CANDIDATE_MAX_LENGTH) }).valid, true);
  for (const candidate of ['E'.repeat(CANDIDATE_MAX_LENGTH + 1), '123456', 'Nome\nEsempio', 'Nome\u0000Esempio']) {
    assert.equal(validateCover({ ...sample, candidate }).valid, false);
  }
});

test('La matricola accetta solo cifre ASCII, senza conversioni numeriche', () => {
  for (const studentId of ['12A', '-12', '1.2', '1e3', '12 34', '１２３', '<b>123</b>']) {
    assert.equal(validateCover({ ...sample, studentId }).valid, false, studentId);
  }
});

test('La matricola non impone una lunghezza esatta e conserva gli zeri iniziali', () => {
  for (const studentId of ['0', '000123', '000000000000000000123456789']) {
    const result = validateCover({ ...sample, studentId });
    assert.equal(result.valid, true);
    assert.equal(result.values.studentId, studentId);
  }
});

test('La completabilità dipende da entrambi i campi', () => {
  const model = createCoverModel();
  assert.equal(model.update({ candidate: sample.candidate }).valid, false);
  assert.equal(model.update({ studentId: '12A' }).valid, false);
  assert.equal(model.update({ studentId: sample.studentId }).valid, true);
  assert.equal(model.update({ candidate: ' ' }).valid, false);
});

test('Un completamento non valido resta in EDITING', () => {
  const model = createCoverModel();
  model.update({ candidate: sample.candidate });
  assert.equal(model.beginCompletion().state, COVER_STATES.EDITING);
  assert.equal(model.complete().state, COVER_STATES.EDITING);
});

test('EDITING passa ad ANIMATING e poi COMPLETED con dati normalizzati', () => {
  const model = createCoverModel();
  model.update({ candidate: ` ${sample.candidate} `, studentId: ` ${sample.studentId} ` });
  const animating = model.beginCompletion();
  assert.equal(animating.state, COVER_STATES.ANIMATING);
  assert.deepEqual(animating.values, sample);
  const result = model.complete();
  assert.equal(result.state, COVER_STATES.COMPLETED);
  assert.deepEqual(result.values, sample);
});

test('COMPLETED resta immutabile fino alla modifica esplicita', () => {
  const model = createCoverModel();
  model.update(sample);
  model.beginCompletion();
  model.complete();
  assert.deepEqual(model.update({ candidate: 'Altro nome di fantasia' }).values, sample);
  assert.equal(model.complete().state, COVER_STATES.COMPLETED);
});

test('Tornare a EDITING conserva i valori e permette una nuova compilazione', () => {
  const model = createCoverModel();
  model.update(sample);
  model.beginCompletion();
  model.complete();
  const editing = model.edit();
  assert.equal(editing.state, COVER_STATES.EDITING);
  assert.deepEqual(editing.values, sample);
  model.update({ candidate: 'Nuovo nome di fantasia' });
  model.beginCompletion();
  assert.equal(model.complete().values.candidate, 'Nuovo nome di fantasia');
});

test('Le istanze e gli snapshot non condividono dati modificabili', () => {
  const first = createCoverModel();
  first.update(sample);
  const snapshot = first.getSnapshot();
  snapshot.values.candidate = 'Mutazione esterna';
  assert.deepEqual(first.getSnapshot().values, sample);
  assert.equal(createCoverModel().getSnapshot().values.candidate, '');
});

test('Stringhe simili a HTML restano stringhe: il rendering sicuro è verificato nel browser', () => {
  const candidate = '<img src=x onerror=alert(1)> Esempio';
  const model = createCoverModel();
  model.update({ ...sample, candidate });
  model.beginCompletion();
  assert.equal(model.complete().values.candidate, candidate);
});

test('Non è possibile saltare ANIMATING o iniziare due completamenti concorrenti', () => {
  const model = createCoverModel();
  model.update(sample);
  assert.equal(model.complete().state, COVER_STATES.EDITING);
  model.beginCompletion();
  model.update({ candidate: 'Tentativo durante animazione', studentId: '9' });
  assert.equal(model.beginCompletion().state, COVER_STATES.ANIMATING);
  assert.deepEqual(model.getSnapshot().values, sample);
  assert.equal(model.edit().state, COVER_STATES.ANIMATING);
});

test('Annullare il completamento conserva i dati e permette un nuovo ciclo', () => {
  const model = createCoverModel();
  model.update(sample);
  model.beginCompletion();
  assert.equal(model.cancelCompletion().state, COVER_STATES.EDITING);
  assert.deepEqual(model.getSnapshot().values, sample);
  assert.equal(model.complete().state, COVER_STATES.EDITING);
  model.beginCompletion();
  assert.equal(model.complete().state, COVER_STATES.COMPLETED);
});
