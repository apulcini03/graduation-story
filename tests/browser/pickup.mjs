import assert from 'node:assert/strict';import {writeFile,readdir,readFile} from 'node:fs/promises';import {connect,navigate} from './cdp.mjs';import {arcadeConfig} from '../../src/config/chapter-02.js';import {neighbors,DIRECTIONS} from '../../src/chapters/chapter-02/arcade-map.js';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),{send,evaluate}=b;let count=0;
const pass=s=>{count++;console.log('PASS '+s)},delay=ms=>new Promise(r=>setTimeout(r,ms));
const motion=()=>evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);
async function pump(){await send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}
async function wait(test,ms=6000){const end=Date.now()+ms;while(!await test()){if(Date.now()>end)throw Error('Timeout console');await pump()}}
const request=d=>evaluate(`document.querySelector('[data-direction="${d}"]').click()`);
async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.arcade-board canvas,.arcade-inventory li,.arcade-feedback,button:not([hidden]),header')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
async function shot(name){if(process.env.SPRITE_SCREENSHOTS==='1')name=name.replace('arcade-pickup-resumed','arcade-final-inventory').replace('arcade-pickup-','arcade-final-pickup-');await evaluate(`document.querySelector('.arcade-debug').hidden=true`);const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
function path(from,to){const q=[[from,[]]],seen=new Set();for(const[p,route]of q){if(p.x===to.x&&p.y===to.y)return route;for(const n of neighbors(arcadeConfig.map,p)){const k=`${n.x},${n.y}`;if(seen.has(k))continue;seen.add(k);const d=Object.keys(DIRECTIONS).find(d=>p.x+DIRECTIONS[d].x===n.x&&p.y+DIRECTIONS[d].y===n.y);q.push([n,[...route,d]])}}}
async function items(){return evaluate(`(()=>{const ctx=document.querySelector('.arcade-board canvas').getContext('2d'),colors=[[121,212,236],[141,81,46],[233,166,189]],found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;if(colors.some(rgb=>Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2])))found.push({x,y})}return found})()`)}

async function advanceTo(item,blocked){
 const start=(await motion()).logical,q=[[start,[]]],seen=new Set();let route;
 for(const[p,r]of q){if(p.x===item.x&&p.y===item.y){route=r;break}for(const n of neighbors(arcadeConfig.map,p)){const k=`${n.x},${n.y}`;if(seen.has(k)||blocked.some(b=>b.x===n.x&&b.y===n.y))continue;seen.add(k);const d=Object.keys(DIRECTIONS).find(d=>p.x+DIRECTIONS[d].x===n.x&&p.y+DIRECTIONS[d].y===n.y);q.push([n,[...r,d]])}}
 assert.ok(route?.length,'Percorso verso oggetto non trovato');let origin=start;await request(route[0]);
 for(let i=0;i<route.length;i++){
  const delta=DIRECTIONS[route[i]],dest={x:origin.x+delta.x,y:origin.y+delta.y};
  await wait(async()=>{const m=await motion();return m.logical.x===origin.x&&m.logical.y===origin.y&&m.progress>.03});
  if(i+1<route.length)await request(route[i+1]);
  await wait(async()=>{const m=await motion();return m.logical.x===dest.x&&m.logical.y===dest.y});
  if((await motion()).pickup)return;
  origin=dest;
 }
 throw Error('Raccolta non avvenuta');
}
async function entities(){return evaluate(`(()=>{const ctx=document.querySelector('.arcade-board canvas').getContext('2d'),colors={'terea-azure':[121,212,236],coffee:[141,81,46],'lady-dior':[233,166,189]},found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;for(const[id,rgb]of Object.entries(colors))if(Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2]))found.push({id,x,y})}return found})()`)}
async function closed(){await wait(async()=>!(await motion()).pickup);assert.equal((await motion()).moving,false);assert.equal((await motion()).requested,null)}
const names={'terea-azure':'Terea Azure',coffee:'Caffè','lady-dior':'Lady Dior'},screens={'terea-azure':'terea',coffee:'coffee','lady-dior':'lady-dior'};
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');const storage=await evaluate(`JSON.stringify({...localStorage})`);let index=0;
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await delay(500);await evaluate(`document.querySelector('[data-arcade-reset]').click();document.querySelector('.arcade-debug').hidden=true`);await pump();
  const order=Object.keys(names);order.push(...order.splice(0,index++%3));
  if(w===390&&process.env.SPRITE_SCREENSHOTS==='1')await shot('arcade-final-collectibles.png');
  const geometry=await evaluate(`['.console-actions','.console-inventory'].map(s=>document.querySelector(s).getBoundingClientRect().y)`);
  for(let n=0;n<3;n++){
   const all=await entities(),target=all.find(i=>i.id===order[n]);await advanceTo(target,all.filter(i=>i!==target));
   const state=await motion();assert.deepEqual(state.logical,{x:target.x,y:target.y});assert.deepEqual(state.visual,state.logical);assert.equal(state.current,null);assert.equal(state.requested,null);assert.equal(state.moving,false);assert.equal(await evaluate(`JSON.parse(document.querySelector('.arcade-board canvas').dataset.avatar).column`),1);
   assert.equal(await evaluate(`document.querySelector('.pickup-overlay').dataset.itemId`),target.id);assert.equal(await evaluate(`document.querySelector('.pickup-name').textContent`),names[target.id]);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),`${n+1}/3`);
   assert.equal(await evaluate(`[...document.querySelectorAll('[data-direction],[data-arcade-pause]')].every(e=>e.disabled)`),true);
   await request('RIGHT');await pump();assert.deepEqual(await motion(),state);
   const rendered=await evaluate(`(()=>{const o=document.querySelector('.pickup-overlay canvas'),i=document.querySelector('[data-item-id="${target.id}"] canvas'),r=o.getBoundingClientRect(),p=document.querySelector('.pickup-panel').getBoundingClientRect(),s=document.querySelector('.console-screen').getBoundingClientRect();return{same:JSON.stringify([...o.getContext('2d').getImageData(0,0,32,32).data])===JSON.stringify([...i.getContext('2d').getImageData(0,0,32,32).data]),smooth:o.getContext('2d').imageSmoothingEnabled,w:o.offsetWidth,h:o.offsetHeight,contained:p.left>=s.left&&p.right<=s.right&&p.top>=s.top&&p.bottom<=s.bottom}})()`);assert.equal(rendered.same,true);assert.equal(rendered.smooth,false);assert.equal(rendered.w,rendered.h);assert.ok(rendered.w>=64&&rendered.w<=96&&rendered.w%32===0);assert.equal(rendered.contained,true);
   await pump();await layout();assert.deepEqual(await evaluate(`['.console-actions','.console-inventory'].map(s=>document.querySelector(s).getBoundingClientRect().y)`),geometry);
   if(w===390){const until=Date.now()+220;while(Date.now()<until)await pump();await shot('arcade-pickup-'+screens[target.id]+'.png')}
   await closed();const stopped=await motion();await delay(180);assert.deepEqual(await motion(),stopped);
  }
  assert.equal(await evaluate(`document.querySelector('[data-item-id=graduation-cap]').dataset.state`),'AVAILABLE');assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'3/4');
  const p=(await motion()).logical,next=neighbors(arcadeConfig.map,p)[0],d=Object.keys(DIRECTIONS).find(d=>p.x+DIRECTIONS[d].x===next.x&&p.y+DIRECTIONS[d].y===next.y);await request(d);await wait(async()=>{const m=await motion();return m.logical.x===next.x&&m.logical.y===next.y});
  if(w===390)await shot('arcade-pickup-resumed.png');pass(`Tre oggetti in ordine variabile, sprite condivisi, stop, chiusura e no-scroll ${w}x${h}`);
 }
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await delay(500);await evaluate(`document.querySelector('[data-arcade-reset]').click()`);let all=await entities();await advanceTo(all[0],all.slice(1));
 await evaluate(`window.dispatchEvent(new Event('blur'))`);assert.equal((await motion()).paused,true);assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),false);const suspended=await motion();await delay(1600);assert.deepEqual(await motion(),suspended);await evaluate(`document.querySelector('[data-arcade-resume]').click()`);assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),true);await closed();pass('Sospensione durante reveal: overlay esclusivi e ripresa esplicita senza movimento');
 await evaluate(`document.querySelector('[data-arcade-reset]').click()`);await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});all=await entities();await advanceTo(all[0],all.slice(1));const reducedStart=Date.now();assert.equal(await evaluate(`getComputedStyle(document.querySelector('.pickup-overlay')).opacity`),'1');await closed();assert.ok(Date.now()-reducedStart>=1100);pass('Movimento ridotto: visualizzazione conservata senza animazioni decorative');
 await evaluate(`document.querySelector('[data-arcade-reset]').click()`);all=await entities();await advanceTo(all[0],all.slice(1));await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await delay(200);await layout();await evaluate(`document.querySelector('[data-arcade-reset]').click()`);assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);assert.equal((await motion()).pickup,false);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');await delay(1700);assert.equal((await motion()).moving,false);pass('Resize e reset durante reveal: nessun overlay o callback residuo');
 const clean=await evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');window.__disposePickup=mountArcadePreview(document.querySelector('#app'));return true})()`);assert.equal(clean,true);all=await entities();await advanceTo(all[0],all.slice(1));assert.equal(await evaluate(`(()=>{const page=document.querySelector('.virtual-console');window.__disposePickup();delete window.__disposePickup;return !page.isConnected&&page.querySelectorAll('.pickup-overlay').length===0})()`),true);await delay(1600);pass('Destroy nel reveal: timeline, sottoscrizioni e overlay eliminati');
 assert.equal(await evaluate(`JSON.stringify({...localStorage})`),storage);assert.deepEqual(b.errors,[]);pass('Nessuna persistenza o errore JavaScript');console.log('SUCCESS '+count+' controlli pickup');
}finally{await b.close()}
