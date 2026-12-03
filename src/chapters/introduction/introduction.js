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
  const position=document.createElement('p');position.className='scene-position';position.textContent=`${index+1} / 4`;controls.append(position);
  for(const label of [...(index>0?['Indietro']:[]),...(index<3?[content.navigation.nextLabel]:[])]){const button=document.createElement('button');button.type='button';button.className='button button--text';button.textContent=label;button.disabled=true;controls.append(button)}
  Object.assign(page.content.style,{opacity:'1',visibility:'visible'});
  const reveal=createNarrativeReveal(page.element,controls);reveal.prepare();
  return {...page, controls, reveal, destroy(){reveal.destroy();page.destroy()}};
}
