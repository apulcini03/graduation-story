import { collectibleDefinitions, spawnRules, finalSpawnRules } from '../../config/chapter-02.js';
import { createSpawner } from './arcade-spawn.js';
import { createFinalSpawner } from './arcade-final-spawn.js';
import { validateCollectibles, createCollection } from './arcade-collectibles.js';
import { DIRECTIONS, isWalkable, validateMap } from './arcade-map.js';
import { isCompletedArcadeCheckpoint } from './chapter-02-checkpoint.js';
export const GAME_STATES = Object.freeze({ READY: 'READY', PLAYING: 'PLAYING', COMPLETED: 'COMPLETED' });
export function createArcadeModel(input, { definitions = collectibleDefinitions, rules = spawnRules, finalRules = finalSpawnRules, random = Math.random } = {}) {
  const map = [...input], { start } = validateMap(map);
  const items = validateCollectibles(definitions), spawn = createSpawner(map, rules, random), spawnFinal = createFinalSpawner(map, finalRules, random);
  const listeners = new Set(), pendingPickups = new Set();
  let collection, position, direction, status, moves, finalSpawn, generation = 0;
  function emit(events) {
    const token = generation;
    for (const event of events) for (const listener of [...listeners]) {
      if (token !== generation) return;
      listener(structuredClone(event));
    }
  }
  function reset() {
    generation++; pendingPickups.clear(); finalSpawn = null;
    position = { ...start }; direction = null; status = GAME_STATES.READY; moves = 0;
    collection = createCollection(items, spawn().positions.map(cell => ({ ...cell })));
  }
  function canMove(nextDirection) {
    const delta = DIRECTIONS[nextDirection];
    return status === GAME_STATES.PLAYING && !!delta && isWalkable(map, { x: position.x + delta.x, y: position.y + delta.y });
  }
  reset();
  return {
    getSnapshot: () => ({ initialPosition: { ...start }, position: { ...position }, direction, status, moves,
      collectibles: collection.getCollectibles(), inventory: collection.getInventory(), collectedCount: collection.getCollectedCount(),
      initialCollectionComplete: collection.areInitialCollectiblesCollected(), finalCollectible: collection.getFinalCollectible(),
      finalEligible: collection.areInitialCollectiblesCollected() && collection.getFinalCollectible().state === 'LOCKED',
      collectionTarget: collection.getFinalCollectible().state === 'LOCKED' ? 3 : 4, finalSpawn: finalSpawn ? structuredClone(finalSpawn) : null }),
    start() { if (status !== GAME_STATES.READY) return false; status = GAME_STATES.PLAYING; return true; },
    canMove,
    move(nextDirection) {
      if (!canMove(nextDirection)) return false;
      const delta = DIRECTIONS[nextDirection];
      position = { x: position.x + delta.x, y: position.y + delta.y }; direction = nextDirection; moves++;
      const events = collection.collect(position);
      for (const event of events) if (event.type === 'collected') {
        if (event.item.initial) pendingPickups.add(event.item.id);
        else {
          // Commit victory before observers run: no subscriber can move again.
          status = GAME_STATES.COMPLETED;
          events.push({ type: 'victory', item: event.item, position: { ...position }, moves });
        }
      }
      emit(events); return true;
    },
    // The presentation coordinator calls this only after a real initial-item reveal.
    // Diagnostic discrete movement closes its reveal explicitly, without a timer.
    finishPickup(id) {
      if (status !== GAME_STATES.PLAYING || !pendingPickups.delete(id)) return false;
      if (collection.areInitialCollectiblesCollected() && !pendingPickups.size && collection.getFinalCollectible().state === 'LOCKED') {
        finalSpawn = spawnFinal(position, collection.getCollectibles().map(item => item.position));
        if (collection.activateFinal(finalSpawn.position)) emit([{ type: 'final-unlocked', item: collection.getFinalCollectible(), spawn: finalSpawn }]);
      }
      return true;
    },
    getCollectibles: () => collection.getCollectibles(),
    getInventory: () => collection.getInventory(),
    getCollectedCount: () => collection.getCollectedCount(),
    areInitialCollectiblesCollected: () => collection.areInitialCollectiblesCollected(),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    isCompleted: () => status === GAME_STATES.COMPLETED,
    // Explicit checkpoint hydration: no moves, spawn replay or collection/victory events.
    restoreCompleted(checkpoint) {
      if (status !== GAME_STATES.READY || moves !== 0 || !isCompletedArcadeCheckpoint(checkpoint)) return false;
      collection.restoreCompleted(); pendingPickups.clear(); finalSpawn = null;
      status = GAME_STATES.COMPLETED; direction = null; return true;
    },
    reset,
  };
}
