import { collectibleDefinitions, spawnRules } from '../../config/chapter-02.js';
import { createSpawner } from './arcade-spawn.js';
import { validateCollectibles, createCollection } from './arcade-collectibles.js';
import { DIRECTIONS, isWalkable, validateMap } from './arcade-map.js';
export const GAME_STATES = Object.freeze({ READY: 'READY', PLAYING: 'PLAYING', COMPLETED: 'COMPLETED' });
export function createArcadeModel(input, { definitions = collectibleDefinitions, rules = spawnRules, random = Math.random } = {}) {
  const map = [...input], { start } = validateMap(map);
  const items = validateCollectibles(definitions), spawn = createSpawner(map, rules, random);
  const listeners = new Set();
  let collection, spawnInfo, position, direction, status, moves;
  function reset() { position = { ...start }; direction = null; status = GAME_STATES.READY; moves = 0; spawnInfo = spawn(); collection = createCollection(items, spawnInfo.positions.map(cell => ({...cell}))); }
  function canMove(nextDirection) {
    const delta = DIRECTIONS[nextDirection];
    return status === GAME_STATES.PLAYING && !!delta &&
      isWalkable(map, { x: position.x + delta.x, y: position.y + delta.y });
  }
  reset();
  return {
    getSnapshot: () => ({ initialPosition: { ...start }, position: { ...position }, direction, status, moves, collectibles: collection.getCollectibles(), inventory: collection.getInventory(), collectedCount: collection.getCollectedCount(), initialCollectionComplete: collection.areInitialCollectiblesCollected() }),
    start() { if (status !== GAME_STATES.READY) return false; status = GAME_STATES.PLAYING; return true; },
    canMove,
    move(nextDirection) {
      if (!canMove(nextDirection)) return false;
      const delta = DIRECTIONS[nextDirection];
      position = { x: position.x + delta.x, y: position.y + delta.y }; direction = nextDirection; moves++;
      const events = collection.collect(position);
      for (const event of events) for (const listener of [...listeners]) listener(structuredClone(event));
      return true;
    },
    getCollectibles: () => collection.getCollectibles(),
    getInventory: () => collection.getInventory(),
    getCollectedCount: () => collection.getCollectedCount(),
    areInitialCollectiblesCollected: () => collection.areInitialCollectiblesCollected(),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    isCompleted: () => status === GAME_STATES.COMPLETED,
    reset,
  };
}
