import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createArcadeJourney(b);
try{
 await navigate(b,'http://127.0.0.1:5174/?debug=1','.virtual-console');await j.completeInitial();await j.win();
 await b.evaluate(`document.querySelector('[data-arcade-continue]').click();window.__returnDocument=true`);
 await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='PAPER'`));
 const before=await j.motion();await b.send('Emulation.setFocusEmulationEnabled',{enabled:false});await b.send('Page.setWebLifecycleState',{state:'frozen'});await j.delay(1000);
 await b.send('Page.setWebLifecycleState',{state:'active'});await b.send('Emulation.setFocusEmulationEnabled',{enabled:true});assert.equal(await b.evaluate('__returnDocument'),true);
 await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='CHAPTER_RESULTS'`));assert.deepEqual(await j.motion(),before);assert.equal((await j.game()).status,'COMPLETED');assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hidden`),false);assert.deepEqual(b.errors,[]);
 console.log('SUCCESS 1 freeze nativo durante ritorno alla tesi, ripresa senza riattivare il gioco');
}finally{await b.close()}
