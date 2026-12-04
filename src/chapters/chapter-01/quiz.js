import {gsap} from 'gsap';
import {createInsidePage} from '../inside-page/inside-page.js';
import {readMotionDuration} from '../../animations/motion.js';
import './quiz.css';
export function createQuizPage(host,config,context,store){
 const model=store.model();const page=createInsidePage(host,{label:'CAPITOLO I',title:'',text:'',pageNumber:'VI'});
 page.element.classList.add('quiz-page');const body=page.content;body.replaceChildren();body.style.opacity='1';body.style.visibility='visible';
 const listeners=new AbortController(),media=matchMedia('(prefers-reduced-motion: reduce)');let tween,settle,busy=false,dead=false,signaled=false,frameLocked=false,actionFrame;
 function animate(target,token,change){
  busy=true;render();
  return new Promise(resolve=>{settle=()=>{tween?.kill();tween=undefined;change?.();gsap.set(target,{opacity:1,clearProps:'transform'});busy=false;settle=undefined;if(!dead){render();(target===feedback?action:heading).focus({preventScroll:true})}resolve()};
   if(media.matches)return settle();
   tween=gsap.fromTo(target,{opacity:0},{opacity:1,duration:readMotionDuration(page.element,token),onComplete:()=>settle?.()});
  });
 }
 const onMedia=e=>{if(e.matches)settle?.()};media.addEventListener('change',onMedia);
 const label=document.createElement('p');label.className='chapter-label';label.textContent='CAPITOLO I';
 const counter=document.createElement('p');counter.className='quiz-counter';
 const heading=document.createElement('h1');heading.id='inside-title';heading.tabIndex=-1;
 const answers=document.createElement('fieldset');answers.className='quiz-answers';const legend=document.createElement('legend');legend.className='visually-hidden';legend.textContent='Scegli una risposta';answers.append(legend);
 const feedback=document.createElement('p');feedback.className='quiz-feedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const action=document.createElement('button');action.type='button';action.className='button button--primary quiz-action';action.dataset.quizAction='';
 body.append(label,counter,heading,answers,feedback,action);
 function render(){
  const s=model.getSnapshot();counter.textContent=`Quesito ${s.index+1} di ${config.questions.length}`;heading.textContent=s.question.text;
  answers.querySelectorAll('label').forEach(e=>e.remove());
  s.question.answers.forEach((answer,i)=>{
   const row=document.createElement('label');row.className='quiz-answer';row.classList.toggle('is-selected',s.selected===answer.id);const radio=document.createElement('input');radio.type='radio';radio.name='exam-answer';radio.value=answer.id;radio.checked=s.selected===answer.id;radio.disabled=s.locked||busy;
   const text=document.createElement('span');text.textContent=`${String.fromCharCode(65+i)}. ${answer.text}`;row.append(radio,text);answers.append(row);
  });
  if(feedback.textContent!==s.feedback)feedback.textContent=s.feedback;
  action.disabled=busy||(!s.locked&&!s.selected);
  action.textContent=s.locked?(s.index===config.questions.length-1?"Verbalizza l'esame.":'Prossimo quesito'):'Conferma risposta';
 }
 answers.addEventListener('change',e=>{if(busy||dead)return;const id=e.target.value;if(model.select(id)){render();[...answers.querySelectorAll('input')].find(input=>input.value===id)?.focus()}},{signal:listeners.signal});
 action.addEventListener('click',async event=>{
  if(dead||busy||frameLocked||event.detail>1)return;
  frameLocked=true;actionFrame=requestAnimationFrame(()=>{frameLocked=false;actionFrame=undefined});
  const s=model.getSnapshot();
  if(!s.locked){if(!model.confirm())return;store.save(model);render();await animate(feedback,'--duration-quiz-feedback');activate()}
  else if(s.completed){activate();context.next()}
  else{busy=true;action.disabled=true;model.next();render();await animate(body,'--duration-quiz-question');if(!dead)heading.focus({preventScroll:true})}
 },{signal:listeners.signal});
 function activate(){if(!dead&&model.getSnapshot().completed&&!signaled){signaled=true;if(!context.complete())signaled=false}}
 render();
 return {...page,activate,destroy(){dead=true;cancelAnimationFrame(actionFrame);listeners.abort();media.removeEventListener('change',onMedia);tween?.kill();settle?.();page.destroy()}};
}
