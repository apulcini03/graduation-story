import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {arcadeConfig} from '../../src/config/chapter-02.js';
import {DIRECTIONS} from '../../src/chapters/chapter-02/arcade-map.js';
import {routeTo} from '../helpers/arcade-route.js';
import {decodePng} from './png.mjs';

// Read-only Canvas instrumentation: delegates the original draw unchanged.
// This observes actual rendered movement; it never accesses or mutates a model.
export const arcadeObserver = `(()=>{window.__chapterCLS=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__chapterCLS+=entry.value}).observe({type:'layout-shift',buffered:true});const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){const result=original.apply(this,args);if(this.canvas.closest('.arcade-board')&&args[0]?.src?.includes('avatar-laurea-32')&&args.length===9){window.__arcadeDraw={x:args[5]/16,y:args[6]/16};window.__arcadeFrames=(window.__arcadeFrames||0)+1};return result};window.__storyWrites=[];const save=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='graduation-story:progress:v1')__storyWrites.push(JSON.parse(value));return save.call(this,key,value)}})()`;

export function createStoryArcadeJourney(b) {
 const {send,evaluate}=b,delay=ms=>new Promise(r=>setTimeout(r,ms));
 async function pump(){await send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}
 async function wait(fn,ms=12000){const end=Date.now()+ms;while(!await fn()){if(Date.now()>end)throw Error('Timeout integrazione');await pump()}}
 const visual=()=>evaluate('window.__arcadeDraw');
 const progress=()=>evaluate(`JSON.parse(localStorage.getItem('graduation-story:progress:v1'))`);
 const request=d=>evaluate(`document.querySelector('[data-direction=${d}]').click()`);
 const itemState=id=>evaluate(`document.querySelector('.arcade-inventory [data-item-id="${id}"]').dataset.state`);
 async function entities(){return evaluate(`(()=>{const c=document.querySelector('.arcade-board canvas'),ctx=c.getContext('2d'),colors={'terea-azure':[121,212,236],coffee:[141,81,46],'lady-dior':[233,166,189]},found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){const data=ctx.getImageData(x*32,y*32,32,32).data;for(const[id,rgb]of Object.entries(colors))if(Array.from({length:1024},(_,i)=>i*4).some(i=>data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2]))found.push({id,x,y})}return found})()`)}
 async function advanceTo(item,blocked=[]){
  const reduced=await evaluate(`matchMedia('(prefers-reduced-motion: reduce)').matches`);const start=await visual(),route=routeTo(arcadeConfig.map,start,item,blocked);assert.ok(route?.length,'Percorso UI valido');let from=start;await request(route[0]);
  for(let i=0;i<route.length;i++){
   const d=DIRECTIONS[route[i]],to={x:from.x+d.x,y:from.y+d.y};
   if(reduced){const before=await evaluate('window.__arcadeFrames');await wait(()=>evaluate(`window.__arcadeFrames>${before+1}`));}else await wait(async()=>{const p=await visual();return (p.x-from.x)*d.x+(p.y-from.y)*d.y>.025});
   if(i+1<route.length)await request(route[i+1]);
   await wait(async()=>{const p=await visual();return (p.x-from.x)*d.x+(p.y-from.y)*d.y>=.9999});from=to;
  }
  await wait(async()=>{const p=await visual();return Math.abs(p.x-item.x)<.001&&Math.abs(p.y-item.y)<.001});
 }
 async function closed(){await wait(()=>evaluate(`document.querySelector('.pickup-overlay').hidden`));assert.equal(await evaluate(`[...document.querySelectorAll('[data-direction]')].every(b=>!b.disabled)`),true)}
 async function completeInitial(offset=0,third=async()=>{}){
  const order=['terea-azure','coffee','lady-dior'];order.push(...order.splice(0,offset%3));
  for(let i=0;i<3;i++){const all=await entities(),target=all.find(p=>p.id===order[i]);await advanceTo(target,all.filter(p=>p!==target));assert.equal(await itemState(target.id),'COLLECTED');assert.equal(await itemState('graduation-cap'),'LOCKED');if(i===2)await third();await closed();}
  assert.equal(await itemState('graduation-cap'),'AVAILABLE');
 }
 async function cap(){return evaluate(`(()=>{const ctx=document.querySelector('.arcade-board canvas').getContext('2d'),gold=[230,204,150];for(let y=0;y<11;y++)for(let x=0;x<13;x++){if([[0,0],[31,0],[0,31],[31,31]].every(([dx,dy])=>{const p=ctx.getImageData(x*32+dx,y*32+dy,1,1).data;return gold.every((v,i)=>p[i]===v)}))return{x,y}}})()`)}
 async function win(waitReady=true){const target=await cap();assert.ok(target);await advanceTo(target);if(waitReady)await wait(()=>evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='VICTORY_READY'`));assert.equal(await evaluate(`document.querySelector('.inventory-counter').textContent`),'4/4')}
 async function layout(){const r=await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.chapter-02-introduction p,.chapter-02-introduction h1,.chapter-02-introduction svg,.arcade-board canvas,.console-inventory,.arcade-feedback,.virtual-console header,button,.chapter-02-results .inside-page__content > *')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className)})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[])}
 async function picture(file){if(process.env.STORY_SCREENSHOTS==='0')return;const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+file,import.meta.url),Buffer.from(r.data,'base64'))}
 async function visiblePaper(){const point=await evaluate(`(()=>{const r=document.querySelector('.chapter-02-results:not([hidden])').getBoundingClientRect();return{x:Math.floor(r.x+20),y:Math.floor(r.y+20)}})()`);const r=await send('Page.captureScreenshot',{format:'png'}),png=decodePng(Buffer.from(r.data,'base64')),i=(point.y*png.width+point.x)*png.channels;assert.ok(png.pixels[i]>225&&png.pixels[i+1]>215&&png.pixels[i+2]>200,'Carta visibile nello screenshot, senza livelli sovrapposti');}
 return {send,evaluate,delay,pump,wait,visual,progress,request,itemState,entities,advanceTo,closed,completeInitial,cap,win,layout,picture,visiblePaper};
}
