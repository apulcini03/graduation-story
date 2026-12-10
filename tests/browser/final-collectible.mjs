import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');
const {send,evaluate,delay,motion,game,capState,pump,wait,request,layout,picture,path,completeInitial,win,reset}=createArcadeJourney(b);
let count=0;const pass=text=>{count++;console.log('PASS '+text)};
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');const storage=await evaluate(`JSON.stringify({...localStorage})`);let index=0;
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await delay(400);await reset();await evaluate(`document.querySelector('.arcade-debug').hidden=true`);await pump();
  const geometry=await evaluate(`['.console-actions','.console-inventory'].map(s=>document.querySelector(s).getBoundingClientRect().y)`);
  if(w===390)await picture('arcade-final-item-locked.png');
  await completeInitial(index++);await layout();
  const idle=await motion();await delay(150);assert.deepEqual(await motion(),idle);assert.equal(idle.requested,null);assert.equal(idle.current,null);
  const sprite=await evaluate(`(()=>{const s=JSON.parse(document.querySelector('.virtual-console').dataset.game),p=s.final.position,c=document.querySelector('.arcade-board canvas'),i=document.querySelector('[data-item-id=graduation-cap] canvas');return{board:[...c.getContext('2d').getImageData(p.x*32,p.y*32,32,32).data],icon:[...i.getContext('2d').getImageData(0,0,32,32).data]}})()`);
  assert.deepEqual(sprite.board.slice(0,4),[230,204,150,255]);
  for(let i=0;i<sprite.icon.length;i+=4)if(sprite.icon[i+3]===255)assert.deepEqual(sprite.board.slice(i,i+4),sprite.icon.slice(i,i+4));
  if(w===390)await picture('arcade-final-item-unlocked.png');
  await win();const state=await motion();assert.deepEqual(state.logical,(await game()).final.position);assert.deepEqual(state.visual,state.logical);assert.equal(state.current,null);assert.equal(state.requested,null);assert.equal(state.pickup,false);
  assert.equal(await capState(),'COLLECTED');assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'4/4');
  assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);assert.equal(await evaluate(`document.querySelector('.arcade-outcome h2').textContent`),'MISSION COMPLETE!');assert.equal(await evaluate(`document.querySelector('.arcade-outcome p').textContent`),'Tutti gli oggetti sono stati raccolti.');
  assert.equal(await evaluate(`[...document.querySelectorAll('[data-direction],[data-arcade-pause]')].every(e=>e.disabled)`),true);
  assert.equal(await evaluate(`JSON.parse(document.querySelector('.arcade-board canvas').dataset.avatar).column`),1);assert.equal(await evaluate(`document.activeElement.matches('[data-arcade-reset]')`),true);
  if(w===390)await picture('arcade-final-item-collected.png');
  await request('LEFT');await evaluate(`window.dispatchEvent(new Event('blur'));document.querySelector('[data-arcade-resume]').click()`);await delay(300);assert.deepEqual(await motion(),state);assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),true);
  await layout();assert.deepEqual(await evaluate(`['.console-actions','.console-inventory'].map(s=>document.querySelector(s).getBoundingClientRect().y)`),geometry);
  // The result banner must leave the entire avatar cell visible.
  assert.equal(await evaluate(`(()=>{const e=document.querySelector('.arcade-outcome').getBoundingClientRect(),c=document.querySelector('.arcade-board canvas').getBoundingClientRect(),p=JSON.parse(document.querySelector('.virtual-console').dataset.game).final.position,tile=c.width/13,a={x:c.x+p.x*tile,y:c.y+p.y*tile};return e.bottom<=a.y||e.top>=a.y+tile||e.right<=a.x||e.left>=a.x+tile})()`),true);
  if(w===390)await picture('arcade-victory-placeholder.png');await reset();
  pass(`Ciclo reale completo, ordine variabile, cap, 4/4, stop definitivo, reset e no-scroll ${w}x${h}`);
 }
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await reset();
 await completeInitial(1,async()=>{
  await evaluate(`window.dispatchEvent(new Event('blur'))`);assert.equal((await motion()).paused,true);assert.equal(await capState(),'LOCKED');assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);
  await delay(1550);assert.equal(await capState(),'LOCKED');await evaluate(`document.querySelector('[data-arcade-resume]').click()`);
 });pass('Sospensione nel terzo overlay: tocco bloccato fino alla chiusura effettiva');
 const before=(await motion()).logical;const cap=(await game()).final.position,route=path(before,cap);await request(route[0]);await wait(async()=>(await motion()).progress>.1);await evaluate(`document.querySelector('[data-arcade-pause]').click()`);const paused=await motion();await delay(300);assert.deepEqual(await motion(),paused);await evaluate(`document.querySelector('[data-arcade-resume]').click()`);await wait(async()=>!(await motion()).moving);assert.equal(await capState(),'AVAILABLE');pass('Pausa e ripresa dopo sblocco: posizione e oggetto conservati');
 await reset();await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await completeInitial(2);await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await pump();await win();await layout();pass('Movimento ridotto e resize prima della vittoria');
 await reset();assert.equal(await completeInitial(0,async()=>{await evaluate(`document.querySelector('[data-arcade-reset]').click()`);return false;}),false);
 await delay(1600);assert.equal(await capState(),'LOCKED');assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');pass('Reset nel terzo reveal: nessuna attivazione tardiva');
 await evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');window.__disposeFinal=mountArcadePreview(document.querySelector('#app'))})()`);
 await completeInitial(0);const detached=await evaluate(`(()=>{const page=document.querySelector('.virtual-console');window.__disposeFinal();return !page.isConnected&&page.querySelectorAll('.arcade-outcome').length===0})()`);assert.equal(detached,true);await delay(300);pass('Destroy dopo sblocco: banner, controller e sottoscrizioni rimossi');
 assert.equal(await evaluate(`JSON.stringify({...localStorage})`),storage);assert.deepEqual(b.errors,[]);pass('Progressi invariati e nessun errore JavaScript');console.log('SUCCESS '+count+' controlli tocco e vittoria');
}finally{await b.close()}
