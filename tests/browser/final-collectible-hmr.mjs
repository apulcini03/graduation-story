import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
import {readFile,writeFile} from 'node:fs/promises';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');
const {send,evaluate,delay,motion,game,capState,pump,wait,request,layout,picture,path,completeInitial,win,reset}=createArcadeJourney(b);
let count=0;const pass=text=>{count++;console.log('PASS '+text)};
const file=new URL('../../src/components/arcade-outcome/arcade-outcome.js',import.meta.url),original=await readFile(file,'utf8');
async function remount(marker, source) {
 await evaluate(`window.${marker}=true`);await writeFile(file,source);
 const deadline=Date.now()+15000;let ready=false;
 while(Date.now()<deadline){
  try {ready=await evaluate(`!window.${marker}&&!!document.querySelector('.virtual-console')?.dataset.game`);if(ready)break;}catch{}
  await delay(100);
 }
 assert.equal(ready,true,'HMR non ha rimontato il documento');
}
async function invalidate(){
 await remount('__finalHMR',original+'\n// Temporary final collectible HMR verification.\n');
 assert.equal(await capState(),'LOCKED');assert.equal((await game()).status,'PLAYING');assert.equal((await motion()).moving,false);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');assert.equal(await evaluate(`document.querySelectorAll('.virtual-console').length`),1);assert.equal(await evaluate(`document.querySelector('.arcade-outcome').hidden`),true);assert.equal(await evaluate(`[...document.querySelectorAll('[data-direction],[data-arcade-pause]')].every(e=>!e.disabled)`),true);
 await remount('__finalRestore',original);
}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');
 assert.equal(await completeInitial(0,async()=>{await invalidate();return false}),false);await delay(1600);assert.equal(await capState(),'LOCKED');pass('HMR nel terzo reveal: nessuno sblocco residuo nella nuova partita');
 await completeInitial(1);await invalidate();pass('HMR dopo sblocco: nuova istanza unica, cap LOCKED e inventario iniziale');
 await completeInitial(2);await win();await invalidate();assert.deepEqual(b.errors,[]);pass('HMR dopo vittoria: controlli ripristinati e nessuno stato COMPLETED persistito');console.log('SUCCESS '+count+' controlli HMR finale');
}finally{await writeFile(file,original);await b.close()}
