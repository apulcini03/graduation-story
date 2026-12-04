import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {connect,navigate,settled} from './cdp.mjs';import {quizConfig} from '../../src/config/chapter-01.js';
const b=await connect(),{send,evaluate}=b;let count=0;
const wait=async c=>evaluate(`(async()=>{const end=performance.now()+14000;while(!(${c})){if(performance.now()>end)throw Error('timeout '+${JSON.stringify(c)});await new Promise(r=>requestAnimationFrame(r))}})()`);
const pass=s=>{count++;console.log('PASS '+s)};
async function shot(name){await evaluate(`new Promise(r=>setTimeout(r,250))`);const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
async function next(){await evaluate(`document.querySelector('[data-navigation="next"]').click()`);await wait(`!document.querySelector('.scene-host').hasAttribute('aria-busy')`);await evaluate(settled)}
async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.inside-page h1,.inside-page p,.inside-page button,.quiz-answer')].filter(e=>{const r=e.getBoundingClientRect();return r.top<-.5||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
try{
 await navigate(b,'http://127.0.0.1:5173/','main');
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});
  await evaluate(`localStorage.removeItem('graduation-story:progress:v1:quiz:v1');localStorage.setItem('graduation-story:progress:v1',JSON.stringify({version:1,currentScene:'introduction-04',completed:['cover','introduction-01','introduction-02','introduction-03'],unlocked:['cover','introduction-01','introduction-02','introduction-03','introduction-04'],status:'in-progress'}))`);
  await navigate(b,'http://127.0.0.1:5173/','main');await wait(`document.querySelector('.resume-page button')`);await evaluate(`document.querySelector('.resume-page button').click()`);await wait(`document.querySelector('[data-navigation="next"]')`);await next();await layout();if(w===390)await shot('quiz-mobile-intro.png');
  await next();assert.equal(await evaluate(`document.querySelector('.quiz-action').disabled`),true);await layout();if(w===390)await shot('quiz-mobile-question.png');
  for(let i=0;i<5;i++){
   assert.equal(await evaluate(`document.querySelector('.quiz-page h1').textContent`),quizConfig.questions[i].text);
   const beforeY=await evaluate(`document.querySelector('.quiz-action').getBoundingClientRect().y`);
   await evaluate(`document.querySelectorAll('.quiz-answer input')[0].click();document.querySelectorAll('.quiz-answer input')[1].click();document.querySelector('.quiz-action').click();document.querySelector('.quiz-action').click()`);
   await evaluate(settled);await layout();await wait(`!document.querySelector('.quiz-action').disabled`);
   assert.equal(await evaluate(`document.querySelector('.quiz-feedback').textContent`),quizConfig.questions[i].answers[1].feedback);assert.equal(await evaluate(`[...document.querySelectorAll('.quiz-answer input')].every(e=>e.disabled)`),true);await layout();assert.ok(Math.abs((await evaluate(`document.querySelector('.quiz-action').getBoundingClientRect().y`))-beforeY)<1);
   if(w===390&&i===0)await shot('quiz-mobile-feedback.png');
   await evaluate(`document.querySelector('.quiz-action').click()`);
   if(i<4)await wait(`document.querySelector('.quiz-counter').textContent==='Quesito ${i+2} di 5'&&!document.querySelector('.quiz-answer input').disabled`);
  }
  await wait(`document.querySelector('.exam-result')`);await layout();assert.ok(Number(await evaluate(`getComputedStyle(document.querySelector('.exam-stamp')).opacity`))<1);
  await wait(`document.querySelector('.exam-result')?.dataset.stampState==='complete'&&!document.querySelector('.scene-host').hasAttribute('aria-busy')`);await layout();assert.equal(await evaluate(`document.querySelector('[data-navigation="next"]')`),null);assert.ok(await evaluate(`document.querySelector('.exam-result').textContent.includes('30 e lode')`));if(w===390)await shot('quiz-mobile-result.png');
  pass('Quiz completo, feedback, gate, timbro e no-scroll '+w+'x'+h);
 }
 assert.deepEqual(b.errors,[]);pass('Nessun errore JavaScript/console');console.log('SUCCESS '+count+' controlli quiz');
}finally{await b.close()}
