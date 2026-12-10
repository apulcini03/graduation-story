import assert from 'node:assert/strict';
import {writeFile,readFile,readdir} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
import {arcadeConfig} from '../../src/config/chapter-02.js';
import {neighbors,DIRECTIONS} from '../../src/chapters/chapter-02/arcade-map.js';
delete process.env.COVER_FRAME_HEARTBEAT;
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),{send,evaluate}=b;
let count=0;const pass=s=>{count++;console.log('PASS '+s)};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function paint(ms=100){const end=Date.now()+ms;do{await send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(60)}while(Date.now()<end)}
async function size(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});await delay(500);await evaluate(`(async()=>{const end=performance.now()+4000;while(innerWidth!==${width}||innerHeight!==${height}){if(performance.now()>end)throw Error('viewport');await new Promise(r=>setTimeout(r,20))}})()`)}
async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.arcade-board canvas,.arcade-inventory li,.arcade-feedback,.arcade-debug,button,header')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
async function findItems(){return evaluate(`(()=>{const c=document.querySelector('.arcade-board canvas'),ctx=c.getContext('2d'),colors={'terea-azure':[121,212,236],coffee:[141,81,46],'lady-dior':[233,166,189]},found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;for(const[id,rgb]of Object.entries(colors))if(Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2]))found.push({id,x,y})}return found})()`)}
function path(from,to){const q=[[from,[]]],seen=new Set();for(const[cell,p]of q){if(cell.x===to.x&&cell.y===to.y)return p;for(const n of neighbors(arcadeConfig.map,cell)){const k=`${n.x},${n.y}`;if(seen.has(k))continue;seen.add(k);const d=Object.keys(DIRECTIONS).find(d=>cell.x+DIRECTIONS[d].x===n.x&&cell.y+DIRECTIONS[d].y===n.y);q.push([n,[...p,d]])}}}
async function position(){const s=await evaluate(`document.querySelector('.arcade-debug').textContent`);const[,x,y]=s.match(/X (\d+) · Y (\d+)/);return{x:+x,y:+y}}
async function move(route){await evaluate(`(()=>{for(const d of ${JSON.stringify(route)})document.querySelector('[data-direction="'+d+'"]').click()})()`)}
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1&step=1','.arcade-preview');const storage=await evaluate(`JSON.stringify({...localStorage})`);
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await size(w,h);await evaluate(`document.querySelector('[data-arcade-reset]').click()`);await paint();await layout();
  let items=await findItems();assert.equal(items.length,3);assert.equal(new Set(items.map(i=>i.id)).size,3);assert.equal(await evaluate(`document.querySelectorAll('.arcade-inventory li').length`),4);
  assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');
  if(w===390)await shot('arcade-collectibles-initial.png');
  const geometry=await evaluate(`(()=>{const c=document.querySelector('.arcade-board canvas').getBoundingClientRect(),b=document.querySelector('[data-arcade-reset]').getBoundingClientRect();return[c.y,b.y]})()`);
  for(let n=1;n<=3;n++){
   const from=await position();items.sort((a,b)=>path(from,a).length-path(from,b).length);const target=items[0];await move(path(from,target));
   assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),`${n}/3`);assert.equal(await evaluate(`document.querySelector('[data-item-id="${target.id}"]').dataset.state`),'COLLECTED');
   assert.match(await evaluate(`document.querySelector('.arcade-feedback').textContent`),/Raccolto:/);assert.ok(await evaluate(`document.querySelector('[data-item-id="${target.id}"]').getAttribute('aria-label').includes('raccolto')`));
   items=await findItems();assert.equal(items.length,3-n);await layout();
   const now=await evaluate(`(()=>{const c=document.querySelector('.arcade-board canvas').getBoundingClientRect(),b=document.querySelector('[data-arcade-reset]').getBoundingClientRect();return[c.y,b.y]})()`);assert.deepEqual(now,geometry);
   if(w===390&&n===1){await paint(100);assert.notEqual(await evaluate(`getComputedStyle(document.querySelector('[data-state=COLLECTED]')).transform`),'none');await shot('arcade-collectibles-partial.png')}
  }
  await paint(1800);assert.equal(await evaluate(`document.querySelector('[data-item-id="graduation-cap"]').dataset.state`),'LOCKED');assert.match(await evaluate(`document.querySelector('.arcade-feedback').textContent`),/Raccolta completata — Obiettivo finale disponibile nello STEP 10.5./);await layout();
  if(w===390)await shot('arcade-collectibles-completed.png');
  const p=await position(),next=neighbors(arcadeConfig.map,p)[0];await move(path(p,next));assert.deepEqual(await position(),next);assert.equal(await evaluate(`document.querySelectorAll('[data-state=COLLECTED]').length`),3);
  await evaluate(`document.querySelector('[data-arcade-reset]').click()`);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');assert.equal(await evaluate(`document.querySelector('.arcade-feedback').textContent`),'');assert.equal((await findItems()).length,3);await paint(1700);assert.equal(await evaluate(`document.querySelector('.arcade-feedback').textContent`),'');
  pass(`Sprite, raccolte reali, feedback, inventario, reset e no-scroll ${w}x${h}`);
 }
 await size(390,844);
 { const items=await findItems(),from=await position();items.sort((a,b)=>path(from,a).length-path(from,b).length);await move(path(from,items[0]));
   assert.ok(await evaluate(`new DOMMatrix(getComputedStyle(document.querySelector('[data-state=COLLECTED]')).transform).a>1`));
   await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await paint(100);
   assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-state=COLLECTED]')).transform`),'none');
   assert.match(await evaluate(`document.querySelector('.arcade-feedback').textContent`),/Raccolto:/);await paint(1800);assert.equal(await evaluate(`document.querySelector('.arcade-feedback').textContent`),'');
   await evaluate(`document.querySelector('[data-arcade-reset]').click()`);pass('Cambio movimento ridotto durante feedback: scala conclusa, scadenza del messaggio conservata');
 }
 await size(390,844);await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 let items=await findItems();const p=await position();items.sort((a,b)=>path(p,a).length-path(p,b).length);await move(path(p,items[0]));await paint(50);assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-state=COLLECTED]')).transform`),'none');pass('Movimento ridotto: raccolta senza variazione di scala');
 assert.equal(await evaluate(`JSON.stringify({...localStorage})`),storage);pass('Progressi e LocalStorage invariati');
 // Rapid collections in one event turn: pending feedback is combined, callbacks are replaced.
 await evaluate(`document.querySelector('[data-arcade-reset]').click()`);items=await findItems();let current=await position(),route=[];while(items.length){items.sort((a,b)=>path(current,a).length-path(current,b).length);const target=items.shift();route.push(...path(current,target));current=target}await move(route);await paint(50);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'3/3');assert.match(await evaluate(`document.querySelector('.arcade-feedback').textContent`),/Terea Azure/);await paint(1800);assert.match(await evaluate(`document.querySelector('.arcade-feedback').textContent`),/Raccolta completata/);pass('Raccolte ravvicinate: messaggio aggregato, completamento e nessun duplicato');
 await evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');window.__disposeCollect=mountArcadePreview(document.querySelector('#app'))})()`);
 items=await findItems();current=await position();items.sort((a,b)=>path(current,a).length-path(current,b).length);await move(path(current,items[0]));
 const clean=await evaluate(`(async()=>{const page=document.querySelector('.arcade-preview'),feedback=page.querySelector('.arcade-feedback'),text=feedback.textContent,slots=[...page.querySelectorAll('li')];window.__disposeCollect();window.__disposeCollect();delete window.__disposeCollect;await new Promise(r=>setTimeout(r,1800));const {gsap}=await import('/node_modules/.vite/deps/gsap.js');return !!text&&!page.isConnected&&gsap.getTweensOf(slots).length===0&&feedback.textContent===text})()`);assert.equal(clean,true);pass('Cleanup durante feedback: nessun tween o callback tardivo');

 for(const file of await readdir(new URL('../../dist/assets/',import.meta.url)))if(/\.(js|css)$/.test(file))assert.doesNotMatch(await readFile(new URL('../../dist/assets/'+file,import.meta.url),'utf8'),/Terea Azure|Lady Dior|arcade-inventory|Obiettivo finale disponibile/);
 await navigate(b,'http://127.0.0.1:4173/?arcade=1','.cover-sheet,.resume-page');assert.equal(await evaluate(`document.querySelector('.arcade-inventory')`),null);pass('Inventario, sprite e contenuti demo esclusi dalla produzione');
 assert.deepEqual(b.errors,[]);pass('Console senza errori');console.log(`SUCCESS ${count} controlli collectibles`);
}finally{await b.close()}
