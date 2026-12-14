import assert from 'node:assert/strict';
import {connect} from './cdp.mjs';
import {arcadeObserver,createStoryArcadeJourney} from './story-arcade-journey.mjs';
import {seedChapter} from './chapter-02-fixture.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createStoryArcadeJourney(b),base='http://127.0.0.1:5173/';let count=0;
const pass=s=>{count++;console.log('PASS '+s)};
const ready=()=>j.wait(()=>b.evaluate(`!!document.querySelector('.scene-host')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:arcadeObserver});await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 for(const phase of ['VICTORY_ANIMATION','RETURN_TRANSITION']){
  await seedChapter(b,j,base,phase==='VICTORY_ANIMATION'?'GAMEPLAY':'VICTORY_READY');
  if(phase==='VICTORY_ANIMATION'){await j.completeInitial();await j.win(false);await j.wait(()=>b.evaluate(`document.querySelector('.victory-overlay').dataset.phase==='CAP_START'`))}
  else{await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='PAPER'`));assert.equal(await b.evaluate(`document.querySelector('[data-arcade-back]').disabled`),true);await j.wait(()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='CHAPTER_RESULTS'`))}
  await b.evaluate(`document.querySelector('[data-arcade-back]').click()`);await ready();const saved=await j.progress();await j.delay(4300);assert.deepEqual(await j.progress(),saved);assert.equal(await b.evaluate(`!!document.querySelector('.chapter-02-introduction')`),true);assert.equal(await b.evaluate(`document.querySelector('.victory-overlay,.virtual-console')`),null);
  await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);await ready();assert.equal(await b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation`),phase==='VICTORY_ANIMATION'?'VICTORY_READY':'CHAPTER_RESULTS');pass('Uscita/controlli protetti in '+phase+': cleanup, checkpoint preservato e rientro statico');
 }
 await seedChapter(b,j,base,'CHAPTER_RESULTS');await b.evaluate(`window.__oldBack=document.querySelector('[data-arcade-back]');document.querySelector('[data-chapter-proceed]').click()`);await j.wait(()=>b.evaluate(`!!document.querySelector('.chapter-three-story')`));const saved=await j.progress();await b.evaluate('__oldBack.click()');await j.delay(500);assert.deepEqual(await j.progress(),saved);assert.equal(await b.evaluate(`!!document.querySelector('.chapter-three-story')`),true);pass('Listener del controllo Back rimosso anche al passaggio lineare al III');
 for(const [w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await j.layout();
  const overflow=await b.evaluate(`[...document.querySelectorAll('.chapter-three-story button,.chapter-three-story p')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+.5}).map(e=>e.textContent)`);assert.deepEqual(overflow,[]);
 }
 await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await b.evaluate(`document.documentElement.style.fontSize='200%'`);await j.delay(150);assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);assert.deepEqual(await b.evaluate(`[...document.querySelectorAll('.chapter-three-story button,.chapter-three-story p')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+.5}).map(e=>e.textContent)`),[]);pass('Pagina narrativa successiva: sei viewport ordinarie e testo al 200% senza overflow orizzontale');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli navigazione/lifecycle Capitolo II');
}finally{await b.close()}
