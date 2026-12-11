import { collectibleSpriteIds } from '../../config/chapter-02.js';
export function validateCollectibles(definitions) {
  if (!Array.isArray(definitions) || definitions.length !== 4 ||
      new Set(definitions.map(item => item?.id)).size !== 4 ||
      definitions.some(item => !item || typeof item.id !== 'string' || !item.id.trim() ||
        typeof item.name !== 'string' || !item.name.trim() || !collectibleSpriteIds.includes(item.sprite) || typeof item.initial !== 'boolean') ||
      definitions.filter(item => item.initial).length !== 3 || definitions[3].initial) {
    throw Error('Configurazione oggetti non valida: tre iniziali e uno finale riservato');
  }
  return definitions.map(item => ({ ...item }));
}
export const FINAL_ITEM_STATES = Object.freeze({ LOCKED: 'LOCKED', AVAILABLE: 'AVAILABLE', COLLECTED: 'COLLECTED' });
export function createCollection(definitions, positions) {
  let index = 0;
  const items = definitions.map(item => ({ ...item, position: item.initial ? { ...positions[index++] } : null, collected: false }));
  let initialComplete = false;
  const final = items.find(item => !item.initial);
  let finalState = FINAL_ITEM_STATES.LOCKED;
  const copy = item => ({ ...item, position: item.position ? { ...item.position } : null });
  return {
    collect(position) {
      const item = items.find(item => !item.collected && item.position && (item.initial || finalState === FINAL_ITEM_STATES.AVAILABLE) && item.position.x === position.x && item.position.y === position.y);
      if (!item) return [];
      item.collected = true;
      if (!item.initial) finalState = FINAL_ITEM_STATES.COLLECTED;
      const events = [{ type: 'collected', item: copy(item) }];
      if (!initialComplete && items.filter(item => item.initial).every(item => item.collected)) {
        initialComplete = true; events.push({ type: 'initial-collection-complete' });
      }
      return events;
    },
    activateFinal(position) {
      if (!initialComplete || finalState !== FINAL_ITEM_STATES.LOCKED || !position ||
        !Number.isInteger(position.x) || !Number.isInteger(position.y) || position.x < 0 || position.y < 0 ||
        items.some(item => !item.collected && item.position?.x === position.x && item.position?.y === position.y)) return false;
      final.position = { ...position }; finalState = FINAL_ITEM_STATES.AVAILABLE; return true;
    },
    getFinalCollectible: () => ({ ...copy(final), state: finalState }),
    restoreCompleted() {
      for (const item of items) { item.collected = true; item.position = null; }
      initialComplete = true; finalState = FINAL_ITEM_STATES.COLLECTED;
    },
    getCollectibles: () => items.filter(item => item.position && !item.collected && (item.initial || finalState === FINAL_ITEM_STATES.AVAILABLE)).map(copy),
    getInventory: () => items.map(item => ({ ...copy(item), state: !item.initial ? finalState : item.collected ? 'COLLECTED' : 'EMPTY' })),
    getCollectedCount: () => items.filter(item => item.collected).length,
    areInitialCollectiblesCollected: () => initialComplete,
  };
}
