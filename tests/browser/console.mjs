import {assertArcadeProduction} from './arcade-production-contract.mjs';
import assert from 'node:assert/strict';import {writeFile,readdir,readFile} from 'node:fs/promises';import {connect,navigate} from './cdp.mjs';import {arcadeConfig} from '../../src/config/chapter-02.js';import {neighbors,DIRECTIONS} from '../../src/chapters/chapter-02/arcade-map.js';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),{send,evaluate}=b;let count=0;
const pass=s=>{count++;console.log('PASS '+s)},delay=ms=>new Promise(r=>setTimeout(r,ms));
const motion=()=>evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);
async function pump(){await send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}
async function wait(test,ms=6000){const end=Date.now()+ms;while(!await test()){if(Date.now()>end)throw Error('Timeout console');await pump()}}
const request=d=>evaluate(`document.querySelector('[data-direction="${d}"]').click()`);
async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.arcade-board canvas,.arcade-inventory li,.arcade-feedback,button:not([hidden]),header')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
async function shot(name){await evaluate(`document.querySelector('.arcade-debug').hidden=true`);const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
function path(from,to){const q=[[from,[]]],seen=new Set();for(const[p,route]of q){if(p.x===to.x&&p.y===to.y)return route;for(const n of neighbors(arcadeConfig.map,p)){const k=`${n.x},${n.y}`;if(seen.has(k))continue;seen.add(k);const d=Object.keys(DIRECTIONS).find(d=>p.x+DIRECTIONS[d].x===n.x&&p.y+DIRECTIONS[d].y===n.y);q.push([n,[...route,d]])}}}
async function items(){return evaluate(`(()=>{const ctx=document.querySelector('.arcade-board canvas').getContext('2d'),colors=[[121,212,236],[141,81,46],[233,166,189]],found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;if(colors.some(rgb=>Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2])))found.push({x,y})}return found})()`)}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');const storage=await evaluate(`JSON.stringify({...localStorage})`);
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await delay(500);await evaluate(`document.querySelector('[data-arcade-reset]').click();document.querySelector('.arcade-debug').hidden=true`);await pump();await layout();assert.equal((await motion()).moving,false);
  assert.equal(await evaluate(`[...document.querySelectorAll('[data-direction],[data-arcade-pause]')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&!!(e.getAttribute('aria-label')||e.textContent)})`),true);
  if(w===390)await shot('arcade-console-initial.png');
  // One physical pointer activation, release, automatic continuation and wall stop.
  const point=await evaluate(`(()=>{const r=document.querySelector('[data-direction=LEFT]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(async()=> (await motion()).logical.x<=4);await wait(async()=>{const m=await motion();if(m.pickup)return false;if(!m.moving&&m.logical.x!==1){await request('LEFT');return false}return !m.moving&&m.logical.x===1},10000);assert.deepEqual((await motion()).logical,{x:1,y:5});await layout();
  await evaluate(`document.querySelector('[data-arcade-reset]').click()`);
  // Buffer a complete route in advance, using actual sprite positions on the canvas.
  let remaining=await items(),p={x:6,y:5},route=[];while(remaining.length){remaining.sort((a,b)=>path(p,a).length-path(p,b).length);const target=remaining.shift();route.push(...path(p,target));p=target}
  await request(route[0]);let origin={x:6,y:5},partial=false;
  for(let i=0;i<route.length;i++){
   await wait(async()=>!(await motion()).pickup);if(!(await motion()).moving)await request(route[i]);
   const delta=DIRECTIONS[route[i]],destination={x:origin.x+delta.x,y:origin.y+delta.y};
   await wait(async()=>{const m=await motion();return m.logical.x===origin.x&&m.logical.y===origin.y&&m.progress>.03});
   if(i+1<route.length)await request(route[i+1]);
   await wait(async()=>{const m=await motion();return m.logical.x===destination.x&&m.logical.y===destination.y});
   if(w===390&&!partial&&await evaluate(`document.querySelector('.inventory-counter').textContent!=='0/3'`)){await shot('arcade-console-collecting.png');partial=true}
   await layout();if((await motion()).pickup){await wait(async()=>!(await motion()).pickup);if(i+1<route.length)await request(route[i+1]);}origin=destination;
  }
  assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'3/4');assert.equal(await evaluate(`document.querySelector('[data-item-id=graduation-cap]').dataset.state`),'AVAILABLE');
  await pump();if(w===390)await shot('arcade-console-completed-inventory.png');
  await evaluate(`document.querySelector('[data-arcade-pause]').click()`);const paused=await motion();assert.equal(paused.paused,true);await delay(300);assert.deepEqual(await motion(),paused);assert.equal(await evaluate(`document.activeElement.matches('[data-arcade-resume]')`),true);await layout();if(w===390)await shot('arcade-console-paused.png');
  await evaluate(`document.querySelector('[data-arcade-resume]').click()`);await wait(async()=>!(await motion()).moving);const stopped=await motion();await delay(300);assert.deepEqual((await motion()).logical,stopped.logical);if(w===390){const end=Date.now()+1800;while(Date.now()<end)await pump();assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'3/4');assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);await shot('arcade-console-completed-inventory.png')}
  pass(`Console, touch, continuità, buffer, raccolta 3/3, pausa e no-scroll ${w}x${h}`);
 }
 await evaluate(`document.querySelector('[data-arcade-reset]').click();document.querySelector('[data-direction=LEFT]').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await wait(async()=>(await motion()).progress>.1);await evaluate(`window.dispatchEvent(new Event('blur'))`);assert.equal((await motion()).paused,true);const paused=await motion();await delay(300);assert.deepEqual(await motion(),paused);await evaluate(`document.querySelector('[data-arcade-resume]').click()`);await wait(async()=>!(await motion()).moving);pass('Tastiera, interruzione esterna e ripresa esplicita al centro successivo');
 await evaluate(`document.querySelector('[data-arcade-reset]').click()`);await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await request('LEFT');await wait(async()=>{const m=await motion();return m.progress>.1&&m.progress<.9});let m=await motion();assert.deepEqual(m.visual,m.logical);await wait(async()=>(await motion()).logical.x<6);pass('Movimento ridotto funzionale e discreto, raccolta invariata');
 await evaluate(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden`);assert.equal((await motion()).paused,true);await evaluate(`document.querySelector('[data-arcade-reset]').click()`);assert.equal((await motion()).paused,false);assert.equal((await motion()).moving,false);pass('Visibility hidden sospende; reset azzera movimento e pausa');
 assert.equal(await evaluate(`JSON.stringify({...localStorage})`),storage);pass('Nessuna persistenza o modifica dei progressi');
 const clean=await evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');const dispose=mountArcadePreview(document.querySelector('#app'));const page=document.querySelector('.virtual-console');page.querySelector('[data-direction=LEFT]').click();dispose();const text=page.querySelector('output').textContent;await new Promise(r=>setTimeout(r,400));page.querySelector('[data-direction=RIGHT]').click();return !page.isConnected&&page.querySelector('output').textContent===text})()`);assert.equal(clean,true);pass('Destroy in movimento: RAF e input eliminati');
 await assertArcadeProduction();
 await navigate(b,'http://127.0.0.1:4173/?arcade=1','.cover-sheet,.resume-page');assert.equal(await evaluate(`document.querySelector('.virtual-console')`),null);pass('Console condivisa inclusa; preview non attivabile in produzione');assert.deepEqual(b.errors,[]);pass('Console JavaScript senza errori');console.log('SUCCESS '+count+' controlli console');
}finally{await b.close()}
