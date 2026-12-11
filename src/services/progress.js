import { normalizeArcadeCheckpoint } from '../chapters/chapter-02/chapter-02-checkpoint.js';
export const PROGRESS_VERSION = 1;
export const PROGRESS_KEY = 'graduation-story:progress:v1';
export const PREVIEW_PROGRESS_KEY = 'graduation-story:navigation-preview:v1';

export function initialProgress(scenes) {
  return { version: PROGRESS_VERSION, currentScene: scenes[0].id, completed: [], unlocked: [scenes[0].id], status: 'started' };
}

/** Whitelist dei progressi v1 e dell'estensione opzionale dei checkpoint del Capitolo II. */
export function validateProgress(data, scenes) {
  if (!data || data.version !== PROGRESS_VERSION || !['started','in-progress','complete'].includes(data.status)
    || !Array.isArray(data.completed) || !Array.isArray(data.unlocked)) return null;
  const available = scenes.filter(s => s.available);
  const ids = available.map(s => s.id);
  const unique = values => values.every(id => typeof id === 'string' && ids.includes(id)) && new Set(values).size === values.length;
  if (!unique(data.completed) || !unique(data.unlocked) || !data.unlocked.includes(data.currentScene)) return null;
  const count = data.unlocked.length;
  if (!count || data.unlocked.some((id,i) => id !== ids[i]) || data.completed.some(id => !data.unlocked.includes(id))) return null;
  // Non si possono oltrepassare buchi non implementati nel registro.
  const lastIndex = scenes.findIndex(s => s.id === data.unlocked[data.unlocked.length - 1]);
  if (scenes.slice(0,lastIndex+1).some(s => !s.available)) return null;
  if (data.unlocked.slice(0,-1).some(id => !data.completed.includes(id))) return null;
  const terminal = scenes.findIndex(s => s.id === data.currentScene) === scenes.length-1;
  if (data.status === 'complete' && (!terminal || !data.completed.includes(data.currentScene))) return null;
  const clean = { version: PROGRESS_VERSION, currentScene: data.currentScene, completed: [...data.completed], unlocked: [...data.unlocked], status: data.status };
  const checkpoint = normalizeArcadeCheckpoint(data.chapterStates?.['chapter-02'], clean);
  if (checkpoint) clean.chapterStates = { 'chapter-02': checkpoint };
  return clean;
}

export function createProgressService({ key = PROGRESS_KEY, scenes, storage = () => globalThis.localStorage }) {
  const access = () => typeof storage === 'function' ? storage() : storage;
  return {
    load() { try { return validateProgress(JSON.parse(access().getItem(key)), scenes); } catch { return null; } },
    save(value) {
      const clean = validateProgress(value, scenes);
      if (!clean) return false;
      try { access().setItem(key, JSON.stringify(clean)); return true; } catch { return false; }
    },
    reset() { try { access().removeItem(key); return true; } catch { return false; } },
  };
}
