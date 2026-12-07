import { validateMap, spawnCandidates, shortestDistance } from './arcade-map.js';
import { spawnRules } from '../../config/chapter-02.js';
export function optimalCollectionRoute(start, cells, distance) {
  if (cells.length !== 3) throw Error('Il bilanciamento richiede tre oggetti');
  return Math.min(...[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(([a,b,c]) =>
    distance(start,cells[a]) + distance(cells[a],cells[b]) + distance(cells[b],cells[c])));
}
export function createSpawner(input, rules = spawnRules, random = Math.random) {
  const map = [...input], { start } = validateMap(map), cells = spawnCandidates(map, start);
  if (cells.length < 3) throw Error('Mappa troppo piccola per tre oggetti distinti');
  if (typeof random !== 'function' || !Number.isInteger(rules.attempts) || rules.attempts < 0 || rules.attempts > 10000 ||
      ['minStart','minPair','routeMin','routeMax'].some(key => !Number.isFinite(rules[key]) || rules[key] < 0) || rules.routeMin > rules.routeMax) throw Error('Parametri spawn non validi');
  const cache = new Map();
  const distance = (a,b) => {
    const key = [`${a.x},${a.y}`, `${b.x},${b.y}`].sort().join('|');
    if (!cache.has(key)) cache.set(key, shortestDistance(map,a,b));
    return cache.get(key);
  };
  const route = chosen => optimalCollectionRoute(start, chosen, distance);
  const balanced = chosen => chosen.every(cell => distance(start,cell) >= rules.minStart) &&
    chosen.every((cell,i) => chosen.slice(i+1).every(other => distance(cell,other) >= rules.minPair)) &&
    route(chosen) >= rules.routeMin && route(chosen) <= rules.routeMax;
  let fallback;
  return () => {
    for (let attempt=0; attempt<rules.attempts; attempt++) {
      const pool = [...cells], chosen = [];
      for (let i=0; i<3; i++) {
        let value;
        try { value = random(); } catch { break; }
        // Bad injected RNGs still terminate and reach the deterministic fallback.
        if (!Number.isFinite(value) || value < 0 || value >= 1) break;
        chosen.push(pool.splice(Math.floor(value*pool.length),1)[0]);
      }
      if (chosen.length === 3 && balanced(chosen)) return { positions: chosen.map(cell => ({...cell})), routeLength: route(chosen), fallback: false, balanced: true };
    }
    if (!fallback) {
      // Finite exhaustive search; on a tighter future map retain basic validity.
      outer: for (let a=0;a<cells.length-2;a++) for(let b=a+1;b<cells.length-1;b++) for(let c=b+1;c<cells.length;c++) {
        const chosen = [cells[a],cells[b],cells[c]];
        if (balanced(chosen)) { fallback = chosen; break outer; }
      }
      fallback ??= cells.slice(0,3);
    }
    return { positions: fallback.map(cell => ({...cell})), routeLength: route(fallback), fallback: true, balanced: balanced(fallback) };
  };
}
