import { normalizeConclusionsCheckpoint } from '../chapters/conclusions/conclusions-checkpoint.js';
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
  // FINAL 01: remove retired section references, preserving the valid prefix.
  const retired = id => typeof id === 'string' && (id === 'appendix' || id.startsWith('appendix-') || id === 'acknowledgments' || id.startsWith('acknowledgments-') || id === 'conclusions-01');
  if ([data.currentScene,...data.completed,...data.unlocked].some(retired)) {
    const unlocked = [];
    for (const id of ids) {
      if (!data.unlocked.includes(id) || unlocked.length && !data.completed.includes(unlocked.at(-1))) break;
      unlocked.push(id);
    }
    if (!unlocked.length) return null;
    data = {...data, unlocked, completed:data.completed.filter(id=>unlocked.includes(id)), currentScene:unlocked.includes(data.currentScene)?data.currentScene:unlocked.at(-1), status:'in-progress'};
  }

  // Reconcile only the new chapter suffix; older chapter records remain strictly validated.
  const firstThree=available.find(s=>s.chapterId==='chapter-03');
  if(firstThree && scenes.some(s=>s.id==='chapter-02-game') && data.completed.includes('chapter-02-game')){
    const prefix=ids.slice(0,ids.indexOf(firstThree.id));
    const validPrefix=prefix.every(id=>data.completed.includes(id)&&data.unlocked.includes(id));
    const unknown=[data.currentScene,...data.completed,...data.unlocked].some(id=>!ids.includes(id));
    if(validPrefix&&unknown){
      const finished=available.filter(s=>s.chapterId==='chapter-03').map(s=>s.id).every(id=>data.completed.includes(id)&&data.unlocked.includes(id));
      data={...data,currentScene:finished?'chapter-03-celebration':firstThree.id,completed:finished?[...prefix,...available.filter(s=>s.chapterId==='chapter-03').map(s=>s.id)]:prefix,unlocked:finished?[...prefix,...available.filter(s=>s.chapterId==='chapter-03').map(s=>s.id)]:[...prefix,firstThree.id],status:'in-progress'};
    }else if(validPrefix&&!data.unlocked.includes(firstThree.id))data={...data,unlocked:[...data.unlocked,firstThree.id]};
  }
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
  const presentation=data.chapterStates?.['chapter-03'];
  const three=scenes.filter(s=>s.chapterId==='chapter-03');
  if(presentation?.version===1&&presentation.presentation==='CELEBRATION'&&three.slice(-2).some(s=>s.id===clean.currentScene)&&clean.completed.includes('chapter-02-game'))clean.chapterStates={...clean.chapterStates,'chapter-03':{version:1,presentation:'CELEBRATION'}};
  const letter = normalizeConclusionsCheckpoint(data.chapterStates?.conclusions, clean);
  if (letter) clean.chapterStates = {...clean.chapterStates, conclusions:letter};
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
