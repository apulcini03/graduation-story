import { createNavigation } from '../services/navigation.js';
import { createSceneContainer } from './scene-container/scene-container.js';
import { createResultsScene } from '../chapters/chapter-03/chapter-03.js';
import { resultsScenes, resultsPreviewEvidence, resultsPreviewCopy as copy } from '../config/chapter-03.js';
const mounted = new WeakMap();
export function mountResultsPreview(root) {
  mounted.get(root)?.();
  let dead=false, container;
  const registry=[{id:'chapter-03',scenes:resultsScenes.map((scene,order)=>({id:scene.id,order,component:'experimental-results',type:'narrative',advance:'read',available:true,navigation:{nextLabel:copy.next}}))}];
  const update=()=>{if(!dead)container.update(navigation,registry[0].scenes)};
  const run=async action=>{if(dead||navigation.isNavigating)return;await action();update()};
  const navigation=createNavigation({registry,render:(scene,options)=>container.render(scene,options)});
  const renderer=(host,content,context)=>{
    const page=createResultsScene(host,content,resultsPreviewEvidence), events=new AbortController();
    const status=document.createElement('p');status.className='experimental-feedback';status.setAttribute('role','status');page.element.append(status);
    const add=(text,action)=>{const b=document.createElement('button');b.type='button';b.className='button button--text';b.textContent=text;b.dataset.navigation='preview';b.addEventListener('click',action,{signal:events.signal});page.controls.append(b)};
    add(copy.replay,()=>run(()=>navigation.goTo(content.id)));
    add(copy.reset,()=>run(async()=>{navigation.reset();await container.mount(navigation.getCurrentScene())}));
    if(content.id===resultsScenes[1].id)add(copy.next,()=>{status.textContent=copy.completed});
    const destroy=page.destroy;
    return {...page,destroy(){events.abort();destroy()}};
  };
  container=createSceneContainer(root,{contentFor:scene=>resultsScenes.find(s=>s.id===scene.id),renderers:{'experimental-results':renderer},onNext:()=>run(()=>navigation.next()),onPrevious:()=>run(()=>navigation.previous())});
  root.classList.add('results-preview');
  // Preserve scene-owned preview controls when the generic container updates navigation.
  run(()=>container.mount(navigation.getCurrentScene()));
  const dispose=()=>{if(dead)return;dead=true;navigation.destroy();container.destroy();root.classList.remove('results-preview');mounted.delete(root)};
  mounted.set(root,dispose);return dispose;
}
