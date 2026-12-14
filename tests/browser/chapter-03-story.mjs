import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';import {finishChapterOne} from './story-first-chapter.mjs';import {arcadeObserver,createStoryArcadeJourney} from './story-arcade-journey.mjs';
import {chapter03Sequence} from '../../src/config/chapter-03.js';
const b=await connect('http://127.0.0.1:9223'),j=createStoryArcadeJourney(b),base=process.env.STORY_URL||'http://127.0.0.1:5173/';let count=0;
const ready=()=>j.wait(()=>b.evaluate(`!!document.querySelector('.scene-host')&&!document.querySelector('.scene-host').hasAttribute('inert')`),18000);
const pass=s=>{count++;console.log('PASS '+s)};
async function next(){await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);await ready()}
async function layout(){await j.layout();assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1`),true)}
async function shot(name){if(process.env.STORY_SCREENSHOTS==='0')return;const r=await b.send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:arcadeObserver});await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await navigate(b,base,'main');await b.evaluate(`localStorage.removeItem('graduation-story:progress:v1');localStorage.removeItem('graduation-story:progress:v1:quiz:v1')`);await finishChapterOne(b,j,base);pass('Copertina reale, matricola, firma, apertura, introduzione e quiz 30 e lode');
 await next();await next();await j.completeInitial();await j.win();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='CHAPTER_RESULTS'`));assert.ok(!(await j.progress()).completed.includes('chapter-02-game'));await b.evaluate(`document.querySelector('[data-chapter-proceed]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='chapter-03-01'`));await ready();pass('Quattro raccolte reali, laurea, verbale e accesso III solo dopo Prosegui');
 for(const [i,scene]of chapter03Sequence().entries()){
  assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),scene.id);await layout();assert.equal((await j.progress()).currentScene,scene.id);assert.equal(await b.evaluate(`[...document.querySelectorAll('button')].some(b=>/Ripeti|Ricomincia/.test(b.textContent))`),false);
  if(i===0)await shot('chapter-03-integrated-introduction.png');if(i===1)await shot('chapter-03-integrated-results.png');if(i===2)await shot('chapter-03-integrated-memory.png');if(i===7)await shot('chapter-03-integrated-celebration.png');
  if(i<7)await next();
 }
 assert.equal(await b.evaluate(`document.querySelector('.celebration-page').dataset.revealState`),'complete');assert.ok(!(await j.progress()).completed.includes('chapter-03-celebration'));pass('Otto scene, evidenze, checkpoint effettivi, animazioni e no-scroll');
 // FINAL 01 replaces the historical index endpoint with the Conclusions and letter.
 await b.evaluate(`document.querySelector('[data-navigation=chapter-complete]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='conclusions-introduction'`));await ready();await layout();assert.ok((await j.progress()).completed.includes('chapter-03-celebration'));assert.equal(await b.evaluate(`!!document.querySelector('.chapter-index')`),false);
 await b.evaluate(`document.querySelector('[data-conclusions-action=next]').click()`);await ready();await b.evaluate(`document.querySelector('[data-conclusions-action=open]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('.personal-letter')?.dataset.letterReady==='true'&&!document.querySelector('.personal-letter').inert`));
 assert.equal((await j.progress()).chapterStates.conclusions.checkpoint,'LETTER_READY');pass('Conclusioni integrate, apertura reale della busta e lettera nello stesso foglio');
 const countPages=Number(await b.evaluate(`document.querySelector('.personal-letter').dataset.total`));
 for(let i=1;i<countPages;i++){await b.evaluate(`document.querySelector('[data-letter-next]').click()`);await j.wait(()=>b.evaluate(`!document.querySelector('.personal-letter').inert`))}
 assert.ok(!(await j.progress()).completed.includes('conclusions-envelope'));await b.evaluate(`document.querySelector('[data-letter-next]').click()`);assert.equal((await j.progress()).chapterStates.conclusions.checkpoint,'COMPLETED');assert.equal(await b.evaluate(`!!document.querySelector('.chapter-index')`),false);
 await j.wait(()=>b.evaluate(`!!document.querySelector('.story-ending')&&!document.querySelector('.scene-host').inert`));
 assert.equal(await b.evaluate(`document.querySelectorAll('.story-ending button').length`),0);
 const stored=await j.progress();await navigate(b,base,'.story-ending');await j.wait(()=>b.evaluate(`document.querySelector('.story-ending').dataset.ready==='true'`));assert.deepEqual((await j.progress()).completed,stored.completed);assert.equal((await j.progress()).status,'complete');pass('CHIUDI LA TESI e refresh diretto sulla schermata finale');assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli E2E completi');
}catch(e){console.error('STATE',await b.evaluate(`({scene:document.querySelector('[data-scene-id]')?.dataset.sceneId,text:document.body.innerText.slice(-600)})`));throw e}finally{await b.close()}
