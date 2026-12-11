import { orderedScenes } from '../config/chapters.js';
import { initialProgress, validateProgress } from './progress.js';
import { ARCADE_SCENE, normalizeArcadeCheckpoint, canAdvanceArcadeCheckpoint } from '../chapters/chapter-02/chapter-02-checkpoint.js';

export function chapterProgress(registry, progress) {
  let eligible = true;
  return registry.map(chapter => {
    const available = chapter.scenes.every(scene => scene.available);
    const completed = available && chapter.scenes.every(scene => progress.completed.includes(scene.id));
    const result = { id: chapter.id, available, completed, eligible, unlocked: chapter.scenes.some(scene => progress.unlocked.includes(scene.id)) };
    eligible = eligible && completed;
    return result;
  });
}

/** Nessun DOM: il renderer viene iniettato e restituisce una Promise. */
export function createNavigation({ registry, progress, render = async () => {}, restored, onChange = () => {} }) {
  const scenes = orderedScenes(registry);
  let state = validateProgress(restored, scenes) || initialProgress(scenes);
  let busy = false, disposed = false, generation = 0;
  const snapshot = () => structuredClone(state);
  const index = () => scenes.findIndex(s => s.id === state.currentScene);
  const current = () => scenes[index()];
  const nextAllowed = () => !disposed && !busy && scenes[index()+1]?.available === true
    && (current().advance === 'read' || state.completed.includes(current().id));
  const previousAllowed = () => !disposed && !busy && scenes[index()-1]?.revisit !== false
    && state.unlocked.includes(scenes[index()-1]?.id);
  const publish = () => {
    const checkpoint = normalizeArcadeCheckpoint(state.chapterStates?.['chapter-02'], state);
    if (checkpoint) state.chapterStates = { 'chapter-02': checkpoint };
    progress?.save(state); onChange(snapshot());
  };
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
    getChapterProgress: () => chapterProgress(registry, state),
    async goTo(id, options) {
      const target = scenes.find(scene => scene.id === id);
      if (disposed || busy || !target?.available || target.revisit === false || !state.unlocked.includes(id)) return false;
      busy = true; const token = ++generation;
      try {
        await render(target, options);
        if (disposed || generation !== token) return false;
        state.currentScene = id; publish(); return true;
      } catch { return false; } finally { if (token === generation) busy = false; }
    },
    setChapterCheckpoint(checkpoint) {
      if (disposed || busy || state.currentScene !== ARCADE_SCENE) return false;
      const previous = normalizeArcadeCheckpoint(state.chapterStates?.['chapter-02'], state);
      if (!previous || !canAdvanceArcadeCheckpoint(previous.checkpoint, checkpoint)) return false;
      state.chapterStates = { 'chapter-02': { version: 1, checkpoint } }; publish(); return true;
    },
    completeScene(id = state.currentScene) {
      if (disposed || busy || id !== state.currentScene) return false;
      if (id === ARCADE_SCENE) {
        if (state.completed.includes(id) || state.chapterStates?.['chapter-02']?.checkpoint !== 'CHAPTER_RESULTS') return false;
        state.chapterStates = { 'chapter-02': { version: 1, checkpoint: 'COMPLETED' } };
      }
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
