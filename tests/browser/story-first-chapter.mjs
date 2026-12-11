import assert from 'node:assert/strict';
import {navigate} from './cdp.mjs';
export async function finishChapterOne(b,j,base){
 const stable=()=>j.wait(()=>b.evaluate(`!!document.querySelector('.scene-host')&&!document.querySelector('.scene-host').hasAttribute('inert')`),18000);
 async function next(){await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);await stable()}
 await navigate(b,base,'.cover-sheet');
 await b.evaluate(`for(const [id,value] of [['cover-candidate','Nome di Esempio'],['cover-student-id','000123']]){const n=document.getElementById(id);n.value=value;n.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('form').requestSubmit()`);
 await j.wait(()=>b.evaluate(`document.querySelector('.cover-sheet')?.dataset.coverState==='COMPLETED'&&!document.querySelector('[data-cover-open]').disabled`));await b.evaluate(`document.querySelector('[data-cover-open]').click()`);await stable();
 for(let i=0;i<4;i++)await next();assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),'chapter-01-01');await next();
 for(let i=0;i<5;i++){
  await b.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  await j.wait(()=>b.evaluate(`document.querySelector('.quiz-action').disabled&&!!document.querySelector('.quiz-answer input')`));
  await b.evaluate(`document.querySelector('.quiz-answer input').click();document.querySelector('.quiz-action').click()`);
  await j.wait(()=>b.evaluate(`!document.querySelector('.quiz-action').disabled`));await b.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');await b.evaluate(`document.querySelector('.quiz-action').click()`);
  if(i<4)await j.wait(()=>b.evaluate(`!document.querySelector('.quiz-answer input').disabled&&document.querySelector('.quiz-action').disabled`));
 }
 await j.wait(()=>b.evaluate(`document.querySelector('.exam-result')?.dataset.stampState==='complete'`));await stable();assert.ok(await b.evaluate(`document.querySelector('.exam-stamp').textContent.includes('30 e lode')`));
}
