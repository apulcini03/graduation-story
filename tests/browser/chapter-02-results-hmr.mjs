import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
const file=new URL('../../src/components/arcade-outcome/arcade-outcome.js',import.meta.url),original=await readFile(file,'utf8');
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createArcadeJourney(b);
try{
 for(const target of ['RETURN_TRANSITION','CHAPTER_RESULTS']){
  await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');await j.completeInitial();await j.win();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);
  await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='${target}'`));
  await b.evaluate('window.__resultsHMR=true');await writeFile(file,original+'\n// Temporary results HMR verification: '+target+'\n');
  let ready=false;const deadline=Date.now()+15000;while(Date.now()<deadline){try{ready=await b.evaluate(`!window.__resultsHMR&&document.querySelector('.arcade-experience')?.dataset.presentation==='GAMEPLAY'`);if(ready)break}catch{}await j.delay(100)}
  assert.equal(ready,true);await j.delay(1800);assert.equal(await b.evaluate(`document.querySelectorAll('.virtual-console').length`),1);assert.equal(await b.evaluate(`document.querySelectorAll('.chapter-02-results').length`),1);assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hidden`),true);assert.equal((await j.game()).status,'PLAYING');
  console.log('PASS HMR in '+target+': nuova partita e nessuna transizione residua');await writeFile(file,original);
 }
 assert.deepEqual(b.errors,[]);console.log('SUCCESS 2 controlli HMR conclusione');
}finally{await writeFile(file,original);await b.close()}
