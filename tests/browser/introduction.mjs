import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
import {connect,navigate,settled,coverCompleted} from './cdp.mjs';import {introduction} from '../../src/config/introduction.js';
const b=await connect(),{send,evaluate}=b;let count=0;
const pass=s=>{count++;console.log('PASS '+s)};
async function wait(c){await evaluate(`(async()=>{const end=performance.now()+14000;while(!(${c})){if(performance.now()>end)throw Error('timeout '+${JSON.stringify(c)});await new Promise(r=>requestAnimationFrame(r))}})()`)}
async function seed(index=0){await evaluate(`localStorage.setItem('graduation-story:progress:v1',JSON.stringify({version:1,currentScene:'introduction-0${index+1}',completed:['cover',...${JSON.stringify(introduction.slice(0,index).map(s=>s.id))}],unlocked:['cover',...${JSON.stringify(introduction.slice(0,index+1).map(s=>s.id))}],status:'in-progress'}))`)}
async function resume(){await navigate(b,'http://127.0.0.1:5173/','main');await wait(`document.querySelector('.resume-page button')`);await evaluate(`document.querySelector('.resume-page button').click()`);await wait(`document.querySelector('.narrative-page')`)}
async function ready(){await wait(`document.querySelector('.narrative-page')?.dataset.revealState==='complete'&&!document.querySelector('.scene-host')?.hasAttribute('aria-busy')`);await evaluate(settled)}
async function trace(){await evaluate(`(()=>{window.__introFrames=[];window.__traceIntro=true;function frame(){if(!__traceIntro)return;const p=document.querySelector('.narrative-page');if(p){const r=p.getBoundingClientRect();const title=p.querySelector('h1'),text=p.querySelector('.inside-page__text'),path=p.querySelector('path');__introFrames.push({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,viewport:[innerWidth,innerHeight],height:r.height,top:r.top,opacity:Number(getComputedStyle(text).opacity),title:Number(getComputedStyle(title).opacity),dash:parseFloat(getComputedStyle(path).strokeDashoffset),outside:[...p.querySelectorAll('p,h1,svg,button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5}).map(e=>e.className)})}requestAnimationFrame(frame)}frame()})()`)}
async function verify(index){const content=introduction[index];assert.deepEqual(await evaluate(`(()=>{const p=document.querySelector('.narrative-page');return[p.querySelector('.inside-page__label').textContent,p.querySelector('.narrative-section').textContent,p.querySelector('h1').textContent,p.querySelector('.inside-page__text').textContent,p.querySelector('footer p').textContent]})()`),[content.label,content.section,content.title,content.text,content.pageNumber]);
 const frames=await evaluate('window.__traceIntro=false;window.__introFrames');assert.ok(frames.length>0);assert.ok(frames.some(f=>f.opacity>0&&f.opacity<1));assert.ok(frames.some(f=>f.title>0&&f.opacity===0));const maxDash=Math.max(...frames.map(f=>f.dash));assert.ok(frames.some(f=>f.dash>0&&f.dash<maxDash));
 for(const f of frames){assert.ok(f.w<=f.viewport[0]&&f.h<=f.viewport[1]+1);assert.deepEqual(f.outside,[]);assert.ok(Math.abs(f.height-frames[0].height)<1&&f.top===frames[0].top,JSON.stringify({index,first:frames[0],bad:f}))}
 assert.equal(await evaluate(`document.querySelectorAll('.narrative-page').length`),1);
}
try{
 await navigate(b,'http://127.0.0.1:5173/','main');
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await seed();await resume();await trace();await ready();
  for(let i=0;i<4;i++){
   if(i){await evaluate(`document.querySelector('[data-navigation="next"]').click()`);await wait(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='introduction-0${i+1}'`);await trace();await ready()}
   await verify(i);
   if(w===390&&process.env.COVER_SKIP_SCREENSHOTS!=='1'){const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL(`../../docs/screenshots/introduction-mobile-${i+1}.png`,import.meta.url),Buffer.from(shot.data,'base64'))}
  }
  assert.equal(await evaluate(`document.querySelector('[data-navigation="next"]').textContent`),'Inizia la prima prova');
  await evaluate(`document.querySelector('[data-navigation="previous"]').click()`);await ready();assert.equal(await evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),'introduction-03');
  pass(`Quattro scene, testi esatti, reveal e no-scroll ${w}x${h}`);
 }
 for(let i=0;i<4;i++){await seed(i);await resume();await ready();assert.equal(await evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),introduction[i].id);pass('Ripristino '+introduction[i].id)}

 await seed();await resume();await wait(`Number(getComputedStyle(document.querySelector('.inside-page__text')).opacity)>.1`);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await ready();pass('Movimento ridotto attivato durante il reveal');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await seed();await navigate(b,'http://127.0.0.1:5173/','main');await evaluate(`(async()=>{const{mountStory}=await import('/src/services/story.js');window.__disposeIntro=mountStory(document.querySelector('#app'));document.querySelector('.resume-page button').click()})()`);await wait(`document.querySelector('.narrative-page')?.dataset.revealState==='revealing'`);await evaluate('window.__disposeIntro()');await evaluate('new Promise(r=>setTimeout(r,3500))');assert.equal(await evaluate(`document.querySelectorAll('.narrative-page').length`),0);pass('Destroy interrompe il reveal e i callback');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await seed();await resume();await ready();assert.equal(await evaluate(`getComputedStyle(document.querySelector('.inside-page__text')).opacity`),'1');pass('Movimento ridotto');
 await evaluate(`localStorage.removeItem('graduation-story:progress:v1')`);await navigate(b,'http://127.0.0.1:5173/');await evaluate(`(()=>{for(const[id,v]of[['cover-candidate','Nome di Esempio'],['cover-student-id','000123']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('form').requestSubmit()})()`);await evaluate(coverCompleted);await evaluate(`document.querySelector('[data-cover-open]').click()`);await ready();assert.equal(await evaluate(`document.querySelectorAll('.narrative-page').length`),1);pass('Apertura adotta la prima scena senza duplicazioni');
 assert.deepEqual(b.errors,[]);pass('Console senza errori');console.log(`SUCCESS ${count} controlli introduzione`);
}finally{await b.close()}
