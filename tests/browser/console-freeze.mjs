import assert from 'node:assert/strict';import {connect,navigate} from './cdp.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),{send,evaluate}=b;
const motion=()=>evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);
async function wait(test){const end=Date.now()+6000;while(!await test()){if(Date.now()>end)throw Error('Timeout freeze');await send('Page.captureScreenshot');await new Promise(r=>setTimeout(r,30))}}
try{
 await navigate(b,process.env.ARCADE_FREEZE_URL||'http://127.0.0.1:5174/?arcade=1&debug=1','.virtual-console');await evaluate(`window.__freezeMarker=true;document.querySelector('[data-direction=LEFT]').click()`);await wait(async()=>(await motion()).progress>.1);
 await send('Emulation.setFocusEmulationEnabled',{enabled:false});await send('Page.setWebLifecycleState',{state:'frozen'});await new Promise(r=>setTimeout(r,1300));await send('Page.setWebLifecycleState',{state:'active'});await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 await wait(async()=>(await motion()).paused);const snapshot=await motion();await new Promise(r=>setTimeout(r,300));assert.equal(await evaluate(`window.__freezeMarker`),true,'Il documento è stato ricaricato dal server anziché ripreso');assert.deepEqual(await motion(),snapshot);
 await evaluate(`document.querySelector('[data-arcade-resume]').click()`);await wait(async()=>!(await motion()).moving);assert.deepEqual((await motion()).logical,{x:5,y:5});assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');assert.deepEqual(b.errors,[]);
 console.log('PASS Freeze CDP reale senza HMR: documento conservato, pausa stabile, ripresa precisa e stop al centro');
}finally{await b.close()}
