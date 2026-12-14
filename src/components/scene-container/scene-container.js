import { createInsidePage } from '../../chapters/inside-page/inside-page.js';
import { createPageTransition } from '../../animations/page-transition.js';
import { readMotionDuration } from '../../animations/motion.js';
import './scene-container.css';

export function createSceneContainer(root, { adopted, contentFor, onNext, onPrevious, onComplete, onReset, onCheckpoint, onPresentation, onLetterCheckpoint, onGoTo, getProgress, getChapters, renderers = { 'inside-page': createInsidePage } }) {
  const host = (adopted?.element || adopted)?.parentElement || document.createElement('div');
  if (!adopted) { root.className = 'cover-screen'; host.className = 'content-container'; root.replaceChildren(host); }
  host.classList.add('scene-host');
  const status = document.createElement('p'); status.className = 'visually-hidden'; status.setAttribute('role','status'); root.append(status);
  const transition = createPageTransition(host);
  let page, controls, listeners, current, contextGeneration = 0, dead = false;
  function disposePage() { contextGeneration++; listeners?.abort(); controls?.remove(); page?.destroy(); }
  function mount(scene, options = {}) {
    disposePage(); current = scene;
    root.classList.toggle('ending-screen',scene.component==='ending');
    root.classList.toggle('conclusions-screen', scene.component === 'conclusions');
    root.classList.toggle('story-arcade', scene.component === 'arcade');
    root.classList.toggle('results-preview',scene.chapterId==='chapter-03');
    const token = contextGeneration;
    const active = action => (...args) => !dead && token === contextGeneration ? action?.(...args) : false;
    if (adopted) { if (adopted.element) page=adopted; else { const element=adopted; page={element,destroy:()=>element.remove()}; } adopted=undefined; }
    else {
      const factory = renderers[scene.component];
      if (!factory) throw new Error('Componente non registrato');
      page = factory(host, contentFor?.(scene), { scene, options, complete: active(() => onComplete(scene.id)), next: active(onNext), previous: active(onPrevious), checkpoint: active(onCheckpoint), presentation: active(onPresentation), letterCheckpoint:active(onLetterCheckpoint), goTo: active(onGoTo), getProgress, getChapters }); page.show(true);
      Object.assign(page.content.style, { opacity: '1', visibility: 'visible' });
    }
    page.element.dataset.sceneId = scene.id;
    page.element.querySelector('footer')?.toggleAttribute('hidden', scene.controls?.pageNumber === false);
    listeners = new AbortController();
    if (page.ownsControls) { controls = undefined; return; }
    controls = page.controls || document.createElement('div'); controls.classList.add('scene-controls'); if (!page.reveal) controls.replaceChildren();
    page.element.append(controls);
    if (scene.type === 'interactive' && scene.completionLabel) add(scene.completionLabel, () => onComplete(scene.id), 'complete');
    if (onReset) add('Ricomincia dall’inizio', onReset, 'reset');
  }
  function add(text, action, id) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'button button--text'; button.textContent = text; button.dataset.navigation = id;
    button.addEventListener('click', action, { signal: listeners.signal }); controls.append(button); return button;
  }
  function focus() {
    if (document.hasFocus()) page.element.focus({ preventScroll: true });
    status.textContent = page.element.querySelector('h1')?.textContent || '';
  }
  return {
    async mount(scene) {
      const ok = await transition.play(() => mount(scene,{restored:true}), {initial:true, reveal:()=>page.reveal}); if (ok) focus();
    },
    async render(scene, options = {}) {
      if (options.adopt) { mount(scene); return; }
      contextGeneration++; page?.deactivate?.();
      const outDuration = scene.component === 'ending' ? readMotionDuration(host,'--duration-ending-out') : scene.component === 'arcade' ? readMotionDuration(host, '--duration-arcade-entry-out') : undefined;
      const ok = await transition.play(() => mount(scene, options), {reveal:()=>page.reveal, outDuration, initial:options.initial});
      if (!ok) throw new Error('Transizione annullata');
      focus();
    },
    update(navigation, scenes) {
      if (page.ownsControls) { if (!navigation.isNavigating) page.activate?.(); return; }
      controls.querySelectorAll('button:not([data-navigation]),[data-navigation="next"],[data-navigation="previous"],.scene-position').forEach(n => n.remove());
      if (current.controls?.previous !== false && navigation.canNavigatePrevious()) add('Indietro', onPrevious, 'previous');
      if (current.controls?.next !== false && navigation.canNavigateNext()) add(current.navigation?.nextLabel || 'Continua', onNext, 'next');
      const siblings = scenes.filter(s => s.chapterId === current.chapterId && s.available);
      if (current.controls?.position !== false && siblings.length > 1) {
        const label = document.createElement('p'); label.className = 'scene-position'; label.textContent = `${siblings.findIndex(s=>s.id===current.id)+1} / ${siblings.length}`; controls.prepend(label);
      }
      page.activate?.();
      const simulate = controls.querySelector('[data-navigation="complete"]');
      if (simulate) simulate.disabled = navigation.getSnapshot().completed.includes(current.id);
    },
    destroy() { dead = true; transition.destroy(); disposePage(); root.classList.remove('story-arcade','results-preview','conclusions-screen','ending-screen'); status.remove(); },
  };
}
