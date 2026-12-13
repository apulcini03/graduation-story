export const experimentalResults = Object.freeze({ quiz: '30 E LODE', arcade: 'SUPERATA', recovered: 'Oggetti recuperati: 4/4' });
export const resultsScenes = Object.freeze([
  Object.freeze({ id: 'chapter-03-01', label: 'CAPITOLO III', title: 'Risultati sperimentali', subtitle: 'Analisi delle evidenze raccolte', text: 'Al termine delle prove sperimentali, è finalmente possibile procedere con una valutazione complessiva della candidata e del percorso da lei intrapreso.', closing: 'I risultati ottenuti sono riportati nelle pagine seguenti.', pageNumber: 'I' }),
  Object.freeze({ id: 'chapter-03-02', label: 'CAPITOLO III', title: 'Esito delle prove', text: '', closing: 'Tutte le prove sono state superate brillantemente.', pageNumber: 'II' }),
]);
// Preview fixture only. Main integration must supply real completion evidence in STEP 11.4.
export const resultsPreviewEvidence = Object.freeze({ quizCompleted: true, arcadeCompleted: true });
export function hasExperimentalEvidence(evidence) { return evidence?.quizCompleted === true && evidence?.arcadeCompleted === true; }
export const resultsPreviewCopy = Object.freeze({ next: 'PROSEGUI', previous: 'Indietro', replay: 'Ripeti animazione', reset: 'Ricomincia', completed: 'Anteprima dei risultati completata.' });
