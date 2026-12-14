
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


export const personalLetter = Object.freeze({
  greeting: null,

  paragraphs: Object.freeze([
    'Probabilmente, se un anno fa ti avessero detto che oggi ti saresti laureata, non ci avresti creduto nemmeno tu. Beh, io sì. Perché basta passare un’ora con te per rendersi conto di quanto tu sia brillante.',

    'Ciò che mi ha stupito di più, però, in questi anni, non è stato tanto il traguardo che hai raggiunto, ma la crescita che hai avuto lungo il percorso. Ed è proprio di questo che sono più orgoglioso.',

    'Goditi ogni istante di questa giornata, perché te la sei meritata. Da domani la strada tornerà a essere in salita, ma sono sicuro che ormai tu sappia benissimo come affrontarla. E, qualunque direzione prenderà, potrai sempre contare su di me.',

    'Congratulazioni, Dottoressa. O meglio, Principessa.',

    'P.S. Come avrai potuto notare, ho passato le ultime settimane a preparare tutto questo. Per il regalo, quindi, dovrai pazientare ancora un giorno.',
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
