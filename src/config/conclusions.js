export const conclusions = Object.freeze({
  introduction: Object.freeze({
    id: 'conclusions-introduction', label: 'CONCLUSIONI', title: 'Al termine di questo percorso',
    paragraphs: Object.freeze([
      'Ogni tesi che si rispetti termina con delle conclusioni.',
      'Ma per queste, forse, è arrivato il momento di abbandonare il linguaggio accademico.',
      'Queste ultime parole sono soltanto per te.',
    ]),
  }),
  envelope: Object.freeze({
    id: 'conclusions-envelope', label: 'CONCLUSIONI', title: 'Una lettera per te',
    text: 'Da aprire con il cuore.', description: 'Busta di carta avorio chiusa con un sigillo ornamentale di ceralacca borgogna.',
    readyDescription: 'Foglio aperto, pronto per la lettera.',
  }),
  controls: Object.freeze({ next: 'PROSEGUI', open: 'APRI LA LETTERA', previous: 'Indietro', replay: 'Ripeti animazione', repeat: 'Ripeti apertura', reset: 'Ricomincia' }),
});

export const envelopeGeometry = Object.freeze({ ratio: 1.6, width: .9, flap: .58, sheetRatio: .75, sheetHeight: .84, insertHeight: .8, extract: .78, angle: -180 });

// Local registry only. Main availability and progression are unchanged in STEP 12.1.
export function conclusionsScenes() {
  return [conclusions.introduction, conclusions.envelope].map((content, order) => ({
    id: content.id, order, component: 'conclusions', type: order ? 'interactive' : 'narrative',
    advance: order ? 'complete' : 'read', available: true, controls: { next: false, previous: false, position: false, pageNumber: false },
  }));
}
