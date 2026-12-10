import { validateMap, isWalkable, spawnCandidates, shortestDistance } from './arcade-map.js';
import { finalSpawnRules } from '../../config/chapter-02.js';

// One finite candidate pass and at most one RNG call. Initial-item spawning is separate.
export function createFinalSpawner(input, rules = finalSpawnRules, random = Math.random) {
  const map = [...input]; validateMap(map);
  if (typeof random !== 'function' || ['preferredMin','targetMin','targetMax'].some(key => !Number.isInteger(rules[key]) || rules[key] < 1)
    || rules.preferredMin > rules.targetMin || rules.targetMin > rules.targetMax) throw Error('Parametri spawn finale non validi');
  return (origin, occupied = []) => {
    if (!isWalkable(map, origin)) throw Error('Origine spawn finale non valida');
    const candidates = spawnCandidates(map, origin, { occupied }).map(position => ({ position, distance: shortestDistance(map, origin, position) }));
    if (!candidates.length) throw Error('Nessuna cella valida per il tocco');
    const target = candidates.filter(cell => cell.distance >= rules.targetMin && cell.distance <= rules.targetMax);
    let value;
    try { if (target.length) value = random(); } catch { /* deterministic fallback */ }
    if (Number.isFinite(value) && value >= 0 && value < 1) return { ...target[Math.floor(value * target.length)], fallback: false };
    const preferred = candidates.filter(cell => cell.distance >= rules.preferredMin);
    const pool = target.length ? target : preferred.length ? preferred : candidates;
    const gap = distance => Math.max(rules.targetMin - distance, distance - rules.targetMax, 0);
    const middle = (rules.targetMin + rules.targetMax) / 2;
    pool.sort((a,b) => gap(a.distance) - gap(b.distance) || Math.abs(a.distance-middle) - Math.abs(b.distance-middle)
      || a.position.y-b.position.y || a.position.x-b.position.x);
    return { ...pool[0], fallback: true };
  };
}
