export const experimentalResults = Object.freeze({ quiz: '30 E LODE', arcade: 'SUPERATA', recovered: 'Oggetti recuperati: 4/4' });
export const resultsScenes = Object.freeze([
  Object.freeze({ id: 'chapter-03-01', label: 'CAPITOLO III', title: 'Risultati sperimentali', subtitle: 'Analisi delle evidenze raccolte', text: 'Al termine delle prove sperimentali, è finalmente possibile procedere con una valutazione complessiva della candidata e del percorso da lei intrapreso.', closing: 'I risultati ottenuti sono riportati nelle pagine seguenti.', pageNumber: 'I' }),
  Object.freeze({ id: 'chapter-03-02', label: 'CAPITOLO III', title: 'Esito delle prove', text: '', closing: 'Tutte le prove sono state superate brillantemente.', pageNumber: 'II' }),
]);
// Pure development exports: production consumers supply real completion evidence.
export const resultsPreviewEvidence = /* @__PURE__ */ Object.freeze({ quizCompleted: true, arcadeCompleted: true });
export function hasExperimentalEvidence(evidence) { return evidence?.quizCompleted === true && evidence?.arcadeCompleted === true; }
export const resultsPreviewCopy = /* @__PURE__ */ Object.freeze({ next: 'PROSEGUI', previous: 'Indietro', replay: 'Ripeti animazione', reset: 'Ricomincia', completed: 'Anteprima dei risultati completata.' });

export const photographicMemories = Object.freeze([
  { id: 'chapter-03-memory-01', title: "Il mio posto preferito", image: '/assets/images/chapter-03/memory-01.webp', alt: "Selfie", fit: 'contain', focalPosition: '50% 50%' },
  { id: 'chapter-03-memory-02', title: "Ricerca sul campo", image: '/assets/images/chapter-03/memory-02.webp', alt: "Ciboooooo", fit: 'contain', focalPosition: '50% 50%' },
  { id: 'chapter-03-memory-03', title: "No stress", image: '/assets/images/chapter-03/memory-03.webp', alt: "Stress", fit: 'contain', focalPosition: '50% 50%' },
  { id: 'chapter-03-memory-04', title: "Due dottori molto seri", image: '/assets/images/chapter-03/memory-04.webp', alt: "Serissimi", fit: 'contain', focalPosition: '50% 50%' },
  { id: 'chapter-03-memory-05', title: "La luce infondo al tunnel", image: '/assets/images/chapter-03/memory-05.webp', alt: "Freddo", fit: 'contain', focalPosition: '50% 50%' },
].map(memory => Object.freeze(memory)));

export function validateMemories(memories) {
  const ids = new Set([...resultsScenes.map(scene => scene.id), celebrationScene.id]);
  for (const memory of memories) {
    if (typeof memory.id !== 'string' || !memory.id || ids.has(memory.id) || typeof memory.title !== 'string' || !memory.title.trim()
      || !(memory.image === null || typeof memory.image === 'string') || typeof memory.alt !== 'string'
      || !['contain', 'cover'].includes(memory.fit) || typeof memory.focalPosition !== 'string'
      || 'caption' in memory || 'subtitle' in memory || 'description' in memory) throw new Error('Ricordo fotografico non valido');
    ids.add(memory.id);
  }
  return memories;
}

export function chapter03Sequence(memories = photographicMemories) {
  return [...resultsScenes, ...validateMemories(memories).map(memory => ({ ...memory, kind: 'photograph', label: 'CAPITOLO III', text: '', pageNumber: '' })), celebrationScene];
}

export const celebrationScene = Object.freeze({
  id: 'chapter-03-celebration', kind: 'celebration', label: 'CAPITOLO III',
  title: 'Valutazione complessiva', distinction: 'DOTTORESSA',
  text: 'Alla luce dei risultati ottenuti, del percorso affrontato e della determinazione dimostrata, non resta che celebrare il traguardo raggiunto.',
  closing: 'Eppure, le conclusioni di questa tesi devono ancora essere scritte.', pageNumber: '',
});
