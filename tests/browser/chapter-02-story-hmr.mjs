import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {connect} from './cdp.mjs';
import {arcadeObserver,createStoryArcadeJourney} from './story-arcade-journey.mjs';
import {seedChapter} from './chapter-02-fixture.mjs';
const file=new URL('../../src/chapters/chapter-02/arcade-experience.js',import.meta.url),original=await readFile(file,'utf8');
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createStoryArcadeJourney(b),base='http://127.0.0.1:5173/';let count=0;
try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:arcadeObserver});await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 for(const phase of ['GAMEPLAY','PICKUP','VICTORY_ANIMATION','RETURN_TRANSITION','CHAPTER_RESULTS','COMPLETED']){
  const checkpoint=['RETURN_TRANSITION'].includes(phase)?'VICTORY_READY':['CHAPTER_RESULTS','COMPLETED'].includes(phase)?phase:'GAMEPLAY';await seedChapter(b,j,base,checkpoint);
  if(phase==='GAMEPLAY'){await j.request('LEFT');await j.wait(async()=>(await j.visual()).x<5.8)}
  if(phase==='PICKUP'){const items=await j.entities();await j.advanceTo(items[0],items.slice(1))}
  if(phase==='VICTORY_ANIMATION'){await j.completeInitial();await j.win(false);await j.wait(()=>b.evaluate(`document.querySelector('.victory-overlay').dataset.phase==='CAP_START'`))}
  if(phase==='RETURN_TRANSITION'){await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='PAPER'`))}
  await b.evaluate('window.__storyHMR=true');await writeFile(file,original+'\n// Temporary story HMR fixture: '+phase+'\n');let reloaded=false;const end=Date.now()+15000;
  while(Date.now()<end){try{reloaded=await b.evaluate(`!window.__storyHMR&&!!document.querySelector('.resume-page')`);if(reloaded)break}catch{}await j.delay(100)}assert.equal(reloaded,true);
  await b.evaluate(`document.querySelector('.resume-page button').click()`);await j.wait(()=>b.evaluate(`!!document.querySelector('.scene-host')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
  const expected=phase==='VICTORY_ANIMATION'||phase==='RETURN_TRANSITION'?'VICTORY_READY':checkpoint;assert.equal((await j.progress()).chapterStates['chapter-02'].checkpoint,expected);await j.delay(1800);assert.equal((await j.progress()).chapterStates['chapter-02'].checkpoint,expected);
  assert.equal(await b.evaluate(`document.querySelectorAll('.arcade-experience').length`),1);if(expected==='GAMEPLAY'){assert.equal(await b.evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');assert.deepEqual(await j.visual(),{x:6,y:5})}
  if(expected==='CHAPTER_RESULTS')await j.visiblePaper();
  count++;console.log('PASS HMR storia '+phase+': checkpoint corretto, istanza unica e nessuna callback obsoleta');await writeFile(file,original);
 }
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli HMR storia');
}finally{await writeFile(file,original);await b.close()}
