import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {arcadeConfig} from '../../src/config/chapter-02.js';
import {DIRECTIONS} from '../../src/chapters/chapter-02/arcade-map.js';
import {routeTo} from '../helpers/arcade-route.js';
// Shared CDP driver: only real direction requests, no model mutation or simulated pickup.
export function createArcadeJourney(b) {
 const {send,evaluate}=b,delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const motion=()=>evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);
async function pump(){await send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}
async function wait(test,ms=6000){const end=Date.now()+ms;while(!await test()){if(Date.now()>end)throw Error('Timeout console');await pump()}}
const request=d=>evaluate(`document.querySelector('[data-direction="${d}"]').click()`);
async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.arcade-board canvas,.arcade-inventory li,.arcade-feedback,button:not([hidden]),header')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
async function shot(name){if(process.env.SPRITE_SCREENSHOTS==='1')name=name.replace('arcade-pickup-resumed','arcade-final-inventory').replace('arcade-pickup-','arcade-final-pickup-');await evaluate(`document.querySelector('.arcade-debug').hidden=true`);const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
const path=(from,to)=>routeTo(arcadeConfig.map,from,to);
async function advanceTo(item,blocked){
 const start=(await motion()).logical,route=routeTo(arcadeConfig.map,start,item,blocked);
 assert.ok(route?.length,'Percorso verso oggetto non trovato');let origin=start;await request(route[0]);
 for(let i=0;i<route.length;i++){
  const delta=DIRECTIONS[route[i]],dest={x:origin.x+delta.x,y:origin.y+delta.y};
  await wait(async()=>{const m=await motion();return m.logical.x===origin.x&&m.logical.y===origin.y&&m.progress>.03});
  if(i+1<route.length)await request(route[i+1]);
  await wait(async()=>{const m=await motion();return m.logical.x===dest.x&&m.logical.y===dest.y});
  if((await motion()).pickup||(await motion()).mode==='COMPLETED')return;
  origin=dest;
 }
 throw Error('Raccolta non avvenuta');
}
async function entities(){return evaluate(`(()=>{const ctx=document.querySelector('.arcade-board canvas').getContext('2d'),colors={'terea-azure':[121,212,236],coffee:[141,81,46],'lady-dior':[233,166,189]},found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;for(const[id,rgb]of Object.entries(colors))if(Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2]))found.push({id,x,y})}return found})()`)}
async function closed(){await wait(async()=>!(await motion()).pickup);assert.equal((await motion()).moving,false);assert.equal((await motion()).requested,null)}
const game=()=>evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.game)`);
const capState=()=>evaluate(`document.querySelector('[data-item-id=graduation-cap]').dataset.state`);
async function picture(file){await shot(file)}
async function completeInitial(viewportIndex=0,thirdHook=async()=>{}){
 const order=['terea-azure','coffee','lady-dior'];order.push(...order.splice(0,viewportIndex%3));
 for(let n=0;n<3;n++){
  const all=await entities(),target=all.find(i=>i.id===order[n]);await advanceTo(target,all.filter(i=>i!==target));
  assert.equal(await capState(),'LOCKED');assert.equal((await game()).final.position,null);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),`${n+1}/3`);
  if(n===2){assert.equal((await game()).pending,true);if(await thirdHook()===false)return false;}
  await closed();
 }
 assert.equal(await capState(),'AVAILABLE');assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'3/4');
 assert.equal(await evaluate(`document.querySelector('.arcade-objective').textContent`),'FINAL ITEM UNLOCKED!\nRaccogli il tocco universitario!');
 assert.equal(await evaluate(`document.querySelector('[data-item-id=graduation-cap] .inventory-mark').textContent`),'!');
}
async function win(waitPresentation=true){const cap=(await game()).final;await advanceTo(cap.position,[]);assert.equal((await motion()).mode,'COMPLETED');if(waitPresentation)await wait(async()=>await evaluate(`document.querySelector('.victory-overlay')?.dataset.phase==='COMPLETE'`),8000)}
async function reset(){await evaluate(`document.querySelector('[data-arcade-reset]').click()`);assert.equal(await capState(),'LOCKED');assert.equal((await game()).status,'PLAYING');assert.equal((await motion()).moving,false);assert.equal(await evaluate(`document.querySelector('.arcade-outcome').hidden`),true);assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3')}

 return {send,evaluate,delay,motion,game,capState,pump,wait,request,layout,shot,picture,path,completeInitial,win,reset};
}
