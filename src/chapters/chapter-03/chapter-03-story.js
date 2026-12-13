import {createChapter03Page,proofEvidence} from './chapter-03-experience.js';
import {createChapterCompletion} from './chapter-completion.js';
import {createChapterIndex} from '../chapter-02/chapter-index.js';
import {celebrationScene} from '../../config/chapter-03.js';
export function createChapter03Story(host,content,context,images){
 const progress=context.getProgress(),completed=progress.completed.includes(celebrationScene.id);
 if(completed&&!context.options?.consult&&(context.options?.index||context.options?.restored)){
  const index=createChapterIndex(host,context.getChapters(),context.goTo);
  return {...index,content:index.element.querySelector('.inside-page__content'),ownsControls:true};
 }
 if(content.id===celebrationScene.id&&!context.options?.restored&&!completed)context.presentation();
 const page=createChapter03Page(host,content,{images,evidence:proofEvidence(progress),restoreCelebration:context.options?.restored||completed});
 page.element.classList.add('chapter-three-story');
 const events=new AbortController(),completion=createChapterCompletion(event=>{if(context.complete()){context.goTo(celebrationScene.id,{index:true})}});
 if(content.id===celebrationScene.id){
  const button=document.createElement('button');button.type='button';button.className='button button--text';button.textContent=completed?'Indice':'PROSEGUI';button.dataset.navigation='chapter-complete';
  button.addEventListener('click',()=>{if(page.element.dataset.revealState!=='complete'||page.element.closest('[inert]'))return;if(completed)context.goTo(celebrationScene.id,{index:true});else completion.complete(true)},{signal:events.signal});page.controls.append(button);
  const back=document.createElement('button');back.type='button';back.className='button button--text';back.textContent='Indietro';back.dataset.navigation='previous';back.disabled=true;page.controls.append(back);
 }
 const destroy=page.destroy;
 return {...page,destroy(){events.abort();completion.destroy();destroy()}};
}
