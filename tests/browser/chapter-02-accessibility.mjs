import assert from 'node:assert/strict';
import {connect} from './cdp.mjs';
import {createStoryArcadeJourney} from './story-arcade-journey.mjs';
import {seedChapter} from './chapter-02-fixture.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createStoryArcadeJourney(b),base='http://127.0.0.1:5173/';
try{
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 for(const [checkpoint,focus]of[['GAMEPLAY','[data-direction=UP]'],['VICTORY_READY','[data-arcade-continue]'],['CHAPTER_RESULTS','.chapter-02-results h1'],['COMPLETED','.experimental-page']]){
  await seedChapter(b,j,base,checkpoint);assert.equal(await b.evaluate(`document.activeElement.matches(${JSON.stringify(focus)})`),true,checkpoint);
  assert.equal(await b.evaluate(`[...document.querySelectorAll('button:not(:disabled)')].filter(e=>e.getClientRects().length&&!e.closest('[inert],[hidden]')).every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})`),true,checkpoint);
  await j.layout();
  if(checkpoint==='CHAPTER_RESULTS'){
   assert.equal(await b.evaluate(`document.querySelector('.virtual-console').hidden&&document.querySelector('.virtual-console').hasAttribute('inert')`),true);
   const ax=await b.send('Accessibility.getFullAXTree');assert.equal(ax.nodes.some(n=>!n.ignored&&n.role?.value==='button'&&['Su','Giù','Sinistra','Destra','Pausa','CONTINUA'].includes(n.name?.value)),false);
  }
 }
 assert.deepEqual(b.errors,[]);console.log('SUCCESS 1 focus ripristinato, target 44 px e console esclusa dall’albero accessibile');
}finally{await b.close()}
