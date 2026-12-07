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
