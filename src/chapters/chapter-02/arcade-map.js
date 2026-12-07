export const DIRECTIONS = Object.freeze({
  UP: Object.freeze({ x: 0, y: -1 }), DOWN: Object.freeze({ x: 0, y: 1 }),
  LEFT: Object.freeze({ x: -1, y: 0 }), RIGHT: Object.freeze({ x: 1, y: 0 }),
});
const key = ({ x, y }) => `${x},${y}`;
export const isValidCoordinate = (map, cell) => !!cell && Number.isInteger(cell.x) &&
  Number.isInteger(cell.y) && cell.y >= 0 && cell.y < map.length && cell.x >= 0 && cell.x < map[0].length;
export const isWalkable = (map, cell) => isValidCoordinate(map, cell) && '.S'.includes(map[cell.y][cell.x]);
export const neighbors = (map, cell) => Object.values(DIRECTIONS)
  .map(delta => ({ x: cell.x + delta.x, y: cell.y + delta.y })).filter(next => isWalkable(map, next));
export function walkableCells(map) {
  return map.flatMap((row, y) => [...row].flatMap((_, x) => isWalkable(map, { x, y }) ? [{ x, y }] : []));
}
function distances(map, origin) {
  const result = new Map();
  if (!isWalkable(map, origin)) return result;
  const queue = [{ ...origin }]; result.set(key(origin), 0);
  for (let i = 0; i < queue.length; i++) {
    for (const cell of neighbors(map, queue[i])) {
      if (!result.has(key(cell))) {
        result.set(key(cell), result.get(key(queue[i])) + 1); queue.push(cell);
      }
    }
  }
  return result;
}
export function reachableCells(map, origin) {
  return [...distances(map, origin).keys()].map(value => {
    const [x, y] = value.split(',').map(Number); return { x, y };
  });
}
export function shortestDistance(map, from, to) {
  return isWalkable(map, to) ? distances(map, from).get(key(to)) ?? Infinity : Infinity;
}
// Candidate enumeration only: no random choice or collectible spawning here.
export function spawnCandidates(map, origin, { minDistance = 1, occupied = [] } = {}) {
  const blocked = new Set(occupied.map(key));
  return [...distances(map, origin)].filter(([id, distance]) => distance >= minDistance && !blocked.has(id))
    .map(([id]) => { const [x, y] = id.split(',').map(Number); return { x, y }; });
}
export function pathComplexity(map) {
  const cells = walkableCells(map), degrees = cells.map(cell => neighbors(map, cell).length);
  const edges = degrees.reduce((sum, degree) => sum + degree, 0) / 2;
  const pending = new Set(cells.map(key)); let components = 0;
  for (const cell of cells) if (pending.has(key(cell))) {
    components++; reachableCells(map, cell).forEach(next => pending.delete(key(next)));
  }
  return { cells: cells.length, edges, components, cycles: edges - cells.length + components,
    intersections: degrees.filter(n => n > 2).length, deadEnds: degrees.filter(n => n === 1).length };
}
export function validateMap(input) {
  if (!Array.isArray(input) || input.length < 3 || input.some(row => typeof row !== 'string') ||
      input[0].length < 3 || input.some(row => row.length !== input[0].length)) throw Error('Mappa non rettangolare o dimensioni non valide');
  const map = [...input];
  if (map.some(row => /[^#.S]/.test(row))) throw Error('Simbolo non riconosciuto');
  const starts = walkableCells(map).filter(({ x, y }) => map[y][x] === 'S');
  if (starts.length !== 1) throw Error('Serve un solo punto iniziale');
  if (walkableCells(map).some(({ x, y }) => !x || !y || x === map[0].length - 1 || y === map.length - 1)) throw Error('Bordo attraversabile');
  const cells = walkableCells(map), reached = reachableCells(map, starts[0]);
  if (cells.length !== reached.length) throw Error('Aree isolate');
  return { width: map[0].length, height: map.length, start: { ...starts[0] }, walkable: cells.length, reachable: reached.length };
}
