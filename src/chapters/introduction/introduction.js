import { createInsidePage } from '../inside-page/inside-page.js';
import { introduction } from '../../config/introduction.js';
import { createNarrativeReveal } from '../../animations/narrative-reveal.js';
import { createIllustration } from './illustrations.js';
import './introduction.css';

export function createIntroductionPage(host, content = introduction[0]) {
  const page=createInsidePage(host,content);page.element.classList.add('narrative-page');page.element.dataset.sceneId=content.id;
  const section=document.createElement('p');section.className='narrative-section';section.textContent=content.section;
  page.content.querySelector('.inside-page__label').after(section,createIllustration(content.illustration));
  const controls=document.createElement('div');controls.className='scene-controls narrative-controls';page.element.append(controls);
  const index=introduction.findIndex(scene=>scene.id===content.id);
  if(index<0)page.element.classList.add('exam-narrative');
  const position=document.createElement('p');position.className='scene-position';position.textContent=content.position || `${index+1} / 4`;if(index>=0||content.position)controls.append(position);
  for(const label of [...((index>0||content.navigation?.previous)?['Indietro']:[]),...((index<3||content.id==='introduction-04')?[content.navigation.nextLabel]:[])]){const button=document.createElement('button');button.type='button';button.className='button button--text';button.textContent=label;button.disabled=true;controls.append(button)}
  Object.assign(page.content.style,{opacity:'1',visibility:'visible'});
  if(content.information){const list=document.createElement('ul');list.className='exam-information narrative-extra';for(const line of content.information){const item=document.createElement('li');item.textContent=line;list.append(item)}page.content.append(list)}
  if(content.closing){const closing=document.createElement('p');closing.className='exam-closing narrative-extra';closing.textContent=content.closing;page.content.append(closing)}
  const reveal=createNarrativeReveal(page.element,controls);reveal.prepare();
  return {...page, controls, reveal, destroy(){reveal.destroy();page.destroy()}};
}
