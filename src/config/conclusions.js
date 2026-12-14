
export const conclusions = Object.freeze({
  introduction: Object.freeze({
    id: 'conclusions-introduction',
    label: 'CONCLUSIONI',
    title: 'Prima di concludere...',
    paragraphs: Object.freeze([
      'Fin qui abbiamo scherzato, ripercorso alcuni ricordi e celebrato il tuo traguardo.',
      'Ma adesso basta con le prove, i voti e la commissione.',
    ]),
  }),

  envelope: Object.freeze({
    id: 'conclusions-envelope',
    label: 'CONCLUSIONI',
    title: 'Questa non richiede preparazione.',
    text: '',
    description: 'Busta di carta avorio chiusa con un sigillo ornamentale di ceralacca borgogna.',
    readyDescription: 'Foglio aperto, pronto per la lettera.',
  }),

  controls: Object.freeze({
    next: 'PROSEGUI',
    open: 'APRI LA LETTERA',
    previous: 'Indietro',
    replay: 'Ripeti animazione',
    repeat: 'Ripeti apertura',
    reset: 'Ricomincia'
  }),
});

export const envelopeGeometry = Object.freeze({
  ratio: 1.6,
  width: .9,
  flap: .58,
  sheetRatio: .75,
  sheetHeight: .84,
  insertHeight: .8,
  extract: .78,
  angle: -180
});

/** Demonstration text only. Replace these strings with the definitive letter later. */
export const personalLetter = Object.freeze({
  greeting: 'Amore mio,',

  paragraphs: Object.freeze([
    'Questo è un paragrafo dimostrativo, utilizzato soltanto per verificare la disposizione del testo sul foglio. Le parole permettono di osservare la larghezza delle righe, la spaziatura e il ritmo della lettura. Non descrivono persone, avvenimenti o ricordi reali. Quando sarà disponibile il contenuto definitivo, questo passaggio potrà essere sostituito nella configurazione senza stabilire in anticipo il numero delle pagine.',

    'Anche questo secondo paragrafo ha una funzione esclusivamente tecnica. La sua lunghezza consente di controllare il passaggio da una pagina alla successiva e il mantenimento della separazione tra i blocchi di testo. Accenti, apostrofi e punteggiatura devono restare leggibili: così, perché, un’altra riga. L’impaginazione deve adattarsi allo spazio disponibile, conservando ogni carattere e rispettando l’ordine originale delle frasi, anche quando una parte del paragrafo deve proseguire su un nuovo foglio.',

    'Il terzo paragrafo completa il contenuto provvisorio della prova di lettura. Serve a verificare la navigazione manuale, il ritorno alle pagine precedenti e il comportamento durante un cambiamento delle dimensioni della finestra. Non contiene una dedica definitiva né informazioni personali. Il lettore può fermarsi su ciascuna pagina per tutto il tempo necessario. La sostituzione di questi esempi richiederà soltanto un aggiornamento dei paragrafi configurati, mentre il componente continuerà a calcolare automaticamente la suddivisione del testo.',
  ]),

  typography: Object.freeze({
    fontSize: null,
    lineHeight: 1.38,
    paragraphGap: '.65em'
  }),
});

export const letterControls = Object.freeze({
  previous: 'Indietro',
  next: 'Avanti',
  finish: 'CHIUDI LA TESI',
  introduction: 'Inizio',
  completed: 'Anteprima delle Conclusioni completata.'
});

export function validateLetter(value) {
  if (
    !value ||
    !(value.greeting == null || typeof value.greeting === 'string') ||
    !Array.isArray(value.paragraphs) ||
    value.paragraphs.some(p => typeof p !== 'string')
  ) {
    throw new TypeError('Configurazione della lettera non valida');
  }

  const type = value.typography || {};

  if (
    type.fontSize != null &&
    (
      !/^(\d+(?:\.\d+)?)(rem|px)$/.test(type.fontSize) ||
      parseFloat(type.fontSize) <
        (type.fontSize.endsWith('px') ? 18 : 1.125)
    )
  ) {
    throw new TypeError('Dimensione del testo non leggibile');
  }

  if (
    type.lineHeight != null &&
    (!Number.isFinite(type.lineHeight) || type.lineHeight < 1.2)
  ) {
    throw new TypeError('Interlinea non valida');
  }

  if (
    type.paragraphGap != null &&
    !/^\d*\.?\d+(em|rem|px)$/.test(type.paragraphGap)
  ) {
    throw new TypeError('Spaziatura non valida');
  }

  return value;
}

// Local registry only. Main availability and progression are unchanged in STEP 12.1.
export function conclusionsScenes() {
  return [conclusions.introduction, conclusions.envelope].map(
    (content, order) => ({
      id: content.id,
      order,
      component: 'conclusions',
      type: order ? 'interactive' : 'narrative',
      advance: order ? 'complete' : 'read',
      available: true,
      controls: {
        next: false,
        previous: false,
        position: false,
        pageNumber: false
      },
    })
  );
}
