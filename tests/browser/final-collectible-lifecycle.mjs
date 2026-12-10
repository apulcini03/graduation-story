import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');
const {send,evaluate,delay,motion,game,capState,pump,wait,request,layout,picture,path,completeInitial,win,reset}=createArcadeJourney(b);
let count=0;const pass=text=>{count++;console.log('PASS '+text)};
try{
 await navigate(b,process.env.ARCADE_FREEZE_URL||'http://127.0.0.1:5174/?debug=1','.virtual-console');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 await completeInitial(1,async()=>{
  await evaluate('window.__finalDocument=true');await send('Emulation.setFocusEmulationEnabled',{enabled:false});
  await send('Page.setWebLifecycleState',{state:'frozen'});await delay(1700);await send('Page.setWebLifecycleState',{state:'active'});await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  assert.equal(await evaluate('window.__finalDocument'),true);assert.equal((await motion()).paused,true);assert.equal(await capState(),'LOCKED');assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);
  await evaluate(`document.querySelector('[data-arcade-resume]').click()`);
 });pass('Freeze nativo nel terzo reveal: documento conservato, cap bloccato e sblocco solo dopo ripresa/chiusura');
 await win();const state=await motion();await send('Emulation.setFocusEmulationEnabled',{enabled:false});await send('Page.setWebLifecycleState',{state:'frozen'});await delay(400);await send('Page.setWebLifecycleState',{state:'active'});await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 assert.deepEqual(await motion(),state);assert.equal((await game()).status,'COMPLETED');assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),true);assert.equal(await capState(),'COLLECTED');assert.deepEqual(b.errors,[]);pass('Freeze dopo vittoria: nessuna pausa o ripresa del movimento');console.log('SUCCESS '+count+' controlli lifecycle finale');
}finally{await b.close()}
