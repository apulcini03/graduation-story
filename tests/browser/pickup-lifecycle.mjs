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

const nativeURL=process.env.PICKUP_LIFECYCLE_URL||'http://127.0.0.1:5174/?arcade=1&debug=1';
try{
 await navigate(b,nativeURL,'.virtual-console');await evaluate(`window.__pickupLifecycle=true;document.querySelector('[data-direction=LEFT]').focus()`);let all=await entities();await advanceTo(all[0],all.slice(1));
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await closed();const stopped=await motion();await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});for(let i=0;i<5;i++)await pump();assert.deepEqual(await motion(),stopped);
 const p=stopped.logical,next=neighbors(arcadeConfig.map,p)[0],direction=Object.keys(DIRECTIONS).find(d=>p.x+DIRECTIONS[d].x===next.x&&p.y+DIRECTIONS[d].y===next.y),key={UP:'ArrowUp',DOWN:'ArrowDown',LEFT:'ArrowLeft',RIGHT:'ArrowRight'}[direction];await send('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:{UP:38,DOWN:40,LEFT:37,RIGHT:39}[direction]});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code:key});assert.equal((await motion()).moving,true);pass('Tasto mantenuto nel reveal: rilascio senza movimento, nuovo comando intenzionale accettato');
 await evaluate(`document.querySelector('[data-arcade-reset]').click()`);all=await entities();await advanceTo(all[0],all.slice(1));for(let i=0;i<4;i++)await pump();const before=await motion();
 await send('Emulation.setFocusEmulationEnabled',{enabled:false});await send('Page.setWebLifecycleState',{state:'frozen'});await delay(1700);await send('Page.setWebLifecycleState',{state:'active'});await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});assert.equal(await evaluate(`window.__pickupLifecycle`),true);assert.equal((await motion()).paused,true);assert.equal(await evaluate(`document.querySelector('.pickup-overlay').hidden`),true);assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),false);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'1/3');assert.deepEqual((await motion()).logical,before.logical);await delay(1500);assert.equal((await motion()).paused,true);
 await evaluate(`document.querySelector('[data-arcade-resume]').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});assert.equal(await evaluate(`document.querySelector('.console-pause').hidden`),true);await closed();assert.deepEqual((await motion()).logical,before.logical);assert.equal((await motion()).moving,false);pass('Freeze reale durante pickup: raccolta conservata, reveal sospeso, pausa esclusiva e ripresa ferma');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli lifecycle pickup');
}finally{await b.close()}
