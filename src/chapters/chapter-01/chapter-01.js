import {createIntroductionPage} from '../introduction/introduction.js';
import {createInsidePage} from '../inside-page/inside-page.js';
import {examIntroduction,examResult} from '../../config/chapter-01.js';
import {createExamStampAnimation} from '../../animations/exam-stamp-animation.js';
import './quiz.css';
export function createExamIntroduction(host){
 const page=createIntroductionPage(host,examIntroduction);page.element.classList.add('exam-introduction');
 return page;
}
export function createExamResult(host){
 const page=createInsidePage(host,examResult);page.element.classList.add('exam-result');page.content.style.opacity='1';page.content.style.visibility='visible';
 const section=document.createElement('p');section.className='narrative-section';section.textContent=examResult.section;page.content.querySelector('.inside-page__label').after(section);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('exam-stamp');svg.setAttribute('viewBox','0 0 160 160');svg.setAttribute('aria-label','APPROVATO — 30 e lode — LA COMMISSIONE');svg.setAttribute('role','img');
 for(const r of [74,66]){const circle=document.createElementNS(svg.namespaceURI,'circle');for(const[k,v]of Object.entries({cx:80,cy:80,r,fill:'none',stroke:'currentColor','stroke-width':1}))circle.setAttribute(k,v);svg.append(circle)}
 for(const[text,y,size]of[['APPROVATO',51,17],['30 e lode',87,32],['LA COMMISSIONE',115,11]]){const el=document.createElementNS(svg.namespaceURI,'text');el.setAttribute('x','80');el.setAttribute('y',y);el.setAttribute('text-anchor','middle');el.setAttribute('fill','currentColor');el.setAttribute('font-size',size);if(text==='30 e lode'){el.setAttribute('font-weight','700');el.setAttribute('textLength','132');el.setAttribute('lengthAdjust','spacingAndGlyphs')}el.textContent=text;svg.append(el)}
 page.content.querySelector('h1').after(svg);
 const dedication=document.createElement('p');dedication.className='exam-dedication';dedication.textContent=examResult.dedication;
 const conclusion=document.createElement('p');conclusion.className='exam-conclusion';conclusion.textContent=examResult.closing;page.content.append(dedication,conclusion);
 const controls=document.createElement('div');controls.className='scene-controls narrative-controls';const position=document.createElement('p');position.className='scene-position';position.textContent='3 / 3';const back=document.createElement('button');back.type='button';back.className='button button--text';back.textContent='Indietro';back.disabled=true;controls.append(position,back);page.element.append(controls);
 const reveal=createExamStampAnimation(page.element);return{...page,controls,reveal,destroy(){reveal.destroy();page.destroy()}};
}
