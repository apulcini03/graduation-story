import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');
const j=createArcadeJourney(b),{send,evaluate,pump,wait,completeInitial,win,reset,layout}=j;let count=0;
const phase=()=>evaluate(`document.querySelector('.victory-overlay').dataset.phase`);
const pass=s=>{count++;console.log('PASS '+s)};
async function bounds(){assert.equal((await j.game()).status,'COMPLETED');assert.equal((await j.motion()).moving,false);assert.equal(await evaluate(`(()=>{const root=document.querySelector('.console-screen').getBoundingClientRect();return ['.victory-avatar','.victory-hat canvas','.victory-message'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.left>=root.left&&r.right<=root.right&&r.top>=root.top&&r.bottom<=root.bottom})})()`),true);await layout()}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');await evaluate('document.fonts.ready');
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await reset();await evaluate(`document.querySelector('.arcade-debug').hidden=true`);await pump();await completeInitial();
  await win(false);assert.equal(await evaluate(`document.querySelector('[data-arcade-reset]').disabled`),true);
  for(const[p,file]of[['ZOOM','zoom'],['CAP_START','cap-start'],['CAP_DESCENT','cap-descent'],['CELEBRATION','celebration']]){
   await wait(async()=>await phase()===p);await bounds();if(w===390){const end=Date.now()+({ZOOM:350,CAP_START:180,CAP_DESCENT:400,CELEBRATION:200}[p]);while(Date.now()<end)await pump();await j.picture('arcade-victory-'+file+'.png');}
  }
  await wait(async()=>await phase()==='COMPLETE');await bounds();assert.equal(await evaluate(`document.querySelector('.victory-overlay').dataset.asset`),'READY');
  assert.equal(await evaluate(`document.querySelector('.victory-message p').textContent`),'Finalmente Dottoressa!');assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'4/4');
  assert.equal(await evaluate(`document.querySelector('[data-arcade-reset]').disabled`),false);
  if(w===390)await j.picture('arcade-victory-cap-worn.png');pass('Sequenza reale, fasi e geometria '+w+'x'+h);
 }
 await reset();await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await completeInitial();await win();assert.equal(await phase(),'COMPLETE');await bounds();pass('Movimento ridotto: risultato diretto');
 await reset();await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await completeInitial();await win(false);await wait(async()=>await phase()==='CAP_START');await evaluate(`window.dispatchEvent(new Event('blur'))`);const stopped=await phase();await j.delay(700);assert.equal(await phase(),stopped);await evaluate(`window.dispatchEvent(new Event('focus'))`);await wait(async()=>await phase()==='COMPLETE');pass('Sospensione/ripresa della presentazione senza movimento');
 await reset();await completeInitial();await win(false);await evaluate(`document.querySelector('[data-arcade-reset]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await j.delay(4300);assert.equal(await evaluate(`document.querySelector('.victory-overlay').hidden`),true);assert.equal((await j.game()).status,'PLAYING');pass('Reset durante sequenza elimina callback vecchie');
 assert.deepEqual(b.errors,[]);pass('Nessun errore JavaScript');console.log('SUCCESS '+count+' controlli victory');
}finally{await b.close()}
