export const arcadeConfig = Object.freeze({
  title: 'Missione: Dottoressa.',
  tileSize: 16,
  map: Object.freeze([
    '#############',
    '#.....#.....#',
    '#.###.#.###.#',
    '#...........#',
    '#.##.###.##.#',
    '#.....S.....#',
    '#.##.###.##.#',
    '#...........#',
    '#.###.#.###.#',
    '#.....#.....#',
    '#############',
  ]),
});

export const collectibleDefinitions = Object.freeze([
  Object.freeze({ id: 'terea-azure', name: 'Terea Azure', sprite: 'azure', initial: true }),
  Object.freeze({ id: 'coffee', name: 'Caffè', sprite: 'coffee', initial: true }),
  Object.freeze({ id: 'lady-dior', name: 'Lady Dior', sprite: 'bag', initial: true }),
  Object.freeze({ id: 'graduation-cap', name: 'Tocco universitario', sprite: 'cap', initial: false }),
]);
export const spawnRules = Object.freeze({ minStart: 4, minPair: 5, routeMin: 20, routeMax: 35, attempts: 64 });

export const collectibleSpriteIds = Object.freeze(['azure', 'coffee', 'bag', 'cap']);

export const movementConfig = Object.freeze({ tileDuration: 250, maxFrame: 500, suspensionGap: 1000 });
export const consoleContent = Object.freeze({ brand: 'GRADUATION • ARCADE', title: 'MISSIONE: DOTTORESSA', inventory: 'INVENTARIO', edition: 'SPECIAL GRADUATION EDITION', pause: 'Pausa', paused: 'PARTITA IN PAUSA', resume: 'Riprendi', reset: 'Ricomincia', complete: 'Raccolta completata.' });

export const finalSpawnRules = Object.freeze({ preferredMin: 8, targetMin: 10, targetMax: 16 });
export const arcadeOutcomeContent = Object.freeze({
  unlockedTitle: 'FINAL ITEM UNLOCKED!', unlockedText: 'Raccogli il tocco universitario!',
  victoryTitle: 'MISSION COMPLETE!', victoryText: 'Tutti gli oggetti sono stati raccolti.',
});

export const chapter02Results = Object.freeze({
  label: 'CAPITOLO II',
  title: 'Missione: Dottoressa',
  subtitle: 'Seconda prova sperimentale',
  outcome: 'PROVA SUPERATA',
  text: 'La candidata ha dimostrato eccellenti capacità di orientamento, determinazione e una straordinaria predisposizione al raggiungimento dei propri obiettivi.',
  summary: Object.freeze([
    Object.freeze(['Oggetti recuperati', '4/4']),
    Object.freeze(['Tocco universitario', 'Acquisito']),
    Object.freeze(['Esito della prova', 'Superata']),
  ]),
  closing: 'La candidata è ufficialmente pronta per il prossimo capitolo.',
  continue: 'CONTINUA',
  proceed: 'PROSEGUI',
  announcement: 'Capitolo II. Prova superata.',
  previewComplete: 'Capitolo II completato.',
});
