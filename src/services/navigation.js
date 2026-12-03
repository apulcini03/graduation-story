import { orderedScenes } from '../config/chapters.js';
import { initialProgress, validateProgress } from './progress.js';

/** Nessun DOM: il renderer viene iniettato e restituisce una Promise. */
export function createNavigation({ registry, progress, render = async () => {}, restored, onChange = () => {} }) {
  const scenes = orderedScenes(registry);
  let state = validateProgress(restored, scenes) || initialProgress(scenes);
  let busy = false, disposed = false, generation = 0;
  const snapshot = () => ({ ...state, completed: [...state.completed], unlocked: [...state.unlocked] });
  const index = () => scenes.findIndex(s => s.id === state.currentScene);
  const current = () => scenes[index()];
  const nextAllowed = () => !disposed && !busy && scenes[index()+1]?.available === true
    && (current().advance === 'read' || state.completed.includes(current().id));
  const previousAllowed = () => !disposed && !busy && scenes[index()-1]?.revisit !== false
    && state.unlocked.includes(scenes[index()-1]?.id);
  const publish = () => { progress?.save(state); onChange(snapshot()); };
  async function move(direction, options) {
    if (!(direction === 1 ? nextAllowed() : previousAllowed())) return false;
    busy = true;
    const token = ++generation;
    const target = scenes[index()+direction];
    try {
      await render(target, options);
      if (disposed || generation !== token) return false;
      if (direction === 1) {
        if (!state.completed.includes(current().id)) state.completed.push(current().id);
        if (!state.unlocked.includes(target.id)) state.unlocked.push(target.id);
      }
      state.currentScene = target.id;
      state.status = 'in-progress';
      publish();
      return true;
    } catch { return false; } finally { if (token === generation) busy = false; }
  }
  return {
    getCurrentScene: () => ({ ...current() }),
    getSnapshot: snapshot,
    get isNavigating() { return busy; },
    canNavigateNext: nextAllowed,
    canNavigatePrevious: previousAllowed,
    next: options => move(1, options),
    previous: options => move(-1, options),
    completeScene(id = state.currentScene) {
      if (disposed || busy || id !== state.currentScene) return false;
      if (!state.completed.includes(id)) state.completed.push(id);
      state.status = index() === scenes.length-1 ? 'complete' : 'in-progress';
      publish(); return true;
    },
    reset() {
      if (busy || disposed) return false;
      generation++; state = initialProgress(scenes); progress?.reset(); onChange(snapshot()); return true;
    },
    destroy() { disposed = true; generation++; busy = false; },
  };
}
