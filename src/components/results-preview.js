import { createCelebrationScene } from '../chapters/chapter-03/celebration-scene.js';
import { createChapterCompletion } from '../chapters/chapter-03/chapter-completion.js';
import { createMemoryImages } from '../chapters/chapter-03/memory-images.js';
import { createMemoryScene } from '../chapters/chapter-03/memory-scene.js';
import { createNavigation } from '../services/navigation.js';
import { createSceneContainer } from './scene-container/scene-container.js';
import { createResultsScene } from '../chapters/chapter-03/chapter-03.js';
import { chapter03Sequence, photographicMemories, resultsPreviewEvidence, resultsPreviewCopy as copy } from '../config/chapter-03.js';
const mounted = new WeakMap();
export function mountResultsPreview(root, { memories = photographicMemories, imageOptions, onChapterComplete } = {}) {
  mounted.get(root)?.();
  const contents=chapter03Sequence(memories), images=createMemoryImages(imageOptions);
  const completion=createChapterCompletion(onChapterComplete);
  let dead=false, container;
  const registry=[{id:'chapter-03',scenes:contents.map((scene,order)=>({id:scene.id,order,component:'experimental-results',type:'narrative',advance:'read',available:true,controls:{position:false},navigation:{nextLabel:copy.next}}))}];
  const update=()=>{if(!dead)container.update(navigation,registry[0].scenes)};
  const run=async action=>{if(dead||navigation.isNavigating)return;await action();update()};
  const navigation=createNavigation({registry,render:(scene,options)=>container.render(scene,options)});
  const renderer=(host,content,context)=>{
    const page=content.kind === 'celebration' ? createCelebrationScene(host,content) : content.kind === 'photograph' ? createMemoryScene(host,content,{index:memories.findIndex(m=>m.id===content.id),memories,images}) : createResultsScene(host,content,resultsPreviewEvidence);
    const events=new AbortController();
    const status=document.createElement('p');status.className='experimental-feedback';status.setAttribute('role','status');page.element.append(status);
    const add=(text,action)=>{const b=document.createElement('button');b.type='button';b.className='button button--text';b.textContent=text;b.dataset.navigation='preview';b.addEventListener('click',action,{signal:events.signal});page.controls.append(b)};
    add(copy.replay,()=>run(()=>navigation.goTo(content.id)));
    add(copy.reset,()=>run(async()=>{completion.reset();navigation.reset();await container.mount(navigation.getCurrentScene())}));
    if(content.id===contents[contents.length - 1].id)add(copy.next,()=>{if(dead||navigation.isNavigating||page.element.dataset.revealState!=='complete'||page.element.closest('[inert]'))return;completion.complete(true);if(status.textContent!==copy.completed)status.textContent=copy.completed;page.element.dataset.chapterComplete='true'});
    if(content.kind==='celebration'){const back=document.createElement('button');back.type='button';back.className='button button--text';back.textContent=copy.previous;back.dataset.navigation='previous';back.disabled=true;page.controls.append(back)}
    const destroy=page.destroy;
    return {...page,destroy(){events.abort();destroy()}};
  };
  container=createSceneContainer(root,{contentFor:scene=>contents.find(s=>s.id===scene.id),renderers:{'experimental-results':renderer},onNext:()=>run(()=>navigation.next()),onPrevious:()=>run(()=>navigation.previous())});
  root.classList.add('results-preview');
  // Preserve scene-owned preview controls when the generic container updates navigation.
  run(()=>container.mount(navigation.getCurrentScene()));
  const dispose=()=>{if(dead)return;dead=true;completion.destroy();images.destroy();navigation.destroy();container.destroy();root.classList.remove('results-preview');mounted.delete(root)};
  mounted.set(root,dispose);return dispose;
}
