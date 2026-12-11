import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
import {chapter02Results as copy} from '../../src/config/chapter-02.js';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createArcadeJourney(b);
let count=0;const pass=s=>{count++;console.log('PASS '+s)};
const state=()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation`);
async function bounds(){
 const r=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.chapter-02-results .inside-page__content > *, .chapter-02-results button,.arcade-continue')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);
 assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[]);
 assert.equal((await j.game()).status,'COMPLETED');assert.equal((await j.motion()).moving,false);
}
async function picture(file){await j.picture(file)}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');
 const storage=await b.evaluate(`JSON.stringify({...localStorage})`);
 await b.evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');window.__chapterEvents=[];window.__disposeResults=mountArcadePreview(document.querySelector('#app'),{onChapterComplete:e=>__chapterEvents.push(e)})})()`);
 let index=0;
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await j.reset();await b.evaluate(`document.querySelector('.arcade-debug').hidden=true`);await j.pump();
  assert.equal(await state(),'GAMEPLAY');assert.equal(await b.evaluate(`document.querySelector('[data-arcade-continue]').hidden`),true);
  assert.equal(await b.evaluate(`document.querySelector('[data-chapter-proceed]').disabled`),true);
  await j.completeInitial(index++);await j.win(false);
  assert.equal(await state(),'VICTORY_ANIMATION');assert.equal(await b.evaluate(`document.querySelector('[data-arcade-continue]').hidden`),true);
  await j.wait(async()=>await state()==='VICTORY_READY',8000);
  assert.equal(await b.evaluate(`document.activeElement.matches('[data-arcade-continue]')`),true);
  const still=await j.motion();await j.delay(250);assert.deepEqual(await j.motion(),still);
  const readyGeometry=await b.evaluate(`(()=>{const b=document.querySelector('[data-arcade-continue]').getBoundingClientRect(),s=document.querySelector('.console-screen').getBoundingClientRect();return {w:b.width,h:b.height,separate:b.top>=s.bottom}})()`);assert.ok(readyGeometry.w>=44&&readyGeometry.h>=44&&readyGeometry.separate);await bounds();
  if(w===390)await picture('arcade-victory-continue.png');
  await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await b.evaluate(`document.querySelector('[data-arcade-continue]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  assert.equal(await state(),'RETURN_TRANSITION');assert.equal(await b.evaluate(`document.querySelector('.virtual-console').hasAttribute('inert')`),true);
  await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='PAPER'`));await bounds();
  assert.equal(await b.evaluate(`document.querySelector('.virtual-console').hidden`),true);assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hasAttribute('inert')`),true);
  if(w===390){await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='REVEAL'`));await picture('arcade-return-transition.png');}
  await j.wait(async()=>await state()==='CHAPTER_RESULTS');await bounds();
  const contents=await b.evaluate(`(()=>{const p=document.querySelector('.chapter-02-results');return{label:p.querySelector('.inside-page__label').textContent,title:p.querySelector('h1').textContent,subtitle:p.querySelector('.chapter-02-results__subtitle').textContent,outcome:p.querySelector('.chapter-02-results__outcome').textContent,text:p.querySelector('.inside-page__text').textContent,summary:[...p.querySelectorAll('dl>div')].map(e=>[e.querySelector('dt').textContent,e.querySelector('dd').textContent]),closing:p.querySelector('.chapter-02-results__closing').textContent,focus:document.activeElement.id,button:p.querySelector('button').getBoundingClientRect().height,consoleHidden:document.querySelector('.virtual-console').hidden}})()`);
  for(const key of ['label','title','subtitle','outcome','text','summary','closing'])assert.deepEqual(contents[key],copy[key]);assert.equal(contents.focus,'chapter-02-results-title');assert.ok(contents.button>=44);assert.equal(contents.consoleHidden,true);
  assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hasAttribute('inert')`),false);
  if(w===390){const until=Date.now()+250;while(Date.now()<until)await j.pump();await picture('chapter-02-results-mobile.png');}
  const before=await b.evaluate('__chapterEvents.length');await b.evaluate(`document.querySelector('[data-chapter-proceed]').click();document.querySelector('[data-chapter-proceed]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  assert.equal(await b.evaluate('__chapterEvents.length'),before+1);assert.deepEqual(await b.evaluate('__chapterEvents.at(-1)'),{chapterId:'chapter-02',status:'completed'});
  assert.equal(await b.evaluate(`document.querySelector('[data-chapter-feedback]').textContent`),copy.previewComplete);await bounds();
  if(w===390){const until=Date.now()+250;while(Date.now()<until)await j.pump();await picture('chapter-02-completed-preview.png');}
  await j.reset();assert.equal(await state(),'GAMEPLAY');assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hidden`),true);
  pass('Percorso reale, Continua, verbale, callback unico, reset e no-scroll '+w+'x'+h);
 }
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await j.completeInitial();await j.win();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);assert.equal(await state(),'CHAPTER_RESULTS');await bounds();pass('Movimento ridotto: verbale diretto dopo comando intenzionale');
 assert.equal(await b.evaluate(`JSON.stringify({...localStorage})`),storage);assert.deepEqual(b.errors,[]);pass('Nessuna scrittura nella persistenza e nessun errore JavaScript');
 console.log('SUCCESS '+count+' controlli conclusione Capitolo II');
}finally{await b.close()}
