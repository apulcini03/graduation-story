import assert from 'node:assert/strict';
import {writeFile,readdir,readFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
import {conclusions} from '../../src/config/conclusions.js';
const b=await connect('http://127.0.0.1:9223');let count=0;
const dev='http://127.0.0.1:5173/?conclusions=1',delay=ms=>new Promise(r=>setTimeout(r,ms));
const pass=s=>{count++;console.log('PASS '+s)};
async function wait(test){const end=Date.now()+14000;while(!await test()){if(Date.now()>end)throw Error('Timeout Conclusioni');await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}}
const ready=()=>wait(()=>b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
const letterReady=()=>wait(()=>b.evaluate(`document.querySelector('.personal-letter')?.dataset.letterReady==='true'&&!document.querySelector('.personal-letter').inert`));
const state=()=>b.evaluate(`document.querySelector('#app').dataset.conclusionsState`);
async function click(id){await b.evaluate(`document.querySelector('[data-conclusions-action="${id}"]').click()`)}
async function layout(){const r=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,width:document.querySelector('.conclusions-page').getBoundingClientRect().width,bad:[...document.querySelectorAll('.conclusions-page h1,.conclusions-page p,.conclusions-book,.letter-stage,.letter-sheet,button')].filter(e=>{if(!e.getClientRects().length||e.closest('.letter-measure-box'))return false;const r=e.getBoundingClientRect();return r.top<-.5||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5}).map(e=>e.className),touch:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[]);assert.ok(r.touch);assert.ok(r.width<=480.1)}
async function shot(name){const r=await b.send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
try{
 await navigate(b,dev,'main');await ready();await b.evaluate(`localStorage.setItem('conclusions-sentinel','keep');window.__before=JSON.stringify({...localStorage})`);const before=await b.evaluate('JSON.stringify({...localStorage})');
 for(const [w,h]of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await navigate(b,dev,'main');await ready();
  assert.equal(await state(),'INTRODUCTION');assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),conclusions.introduction.title);
  assert.deepEqual(await b.evaluate(`[...document.querySelectorAll('.conclusions-paragraph')].map(e=>e.textContent)`),conclusions.introduction.paragraphs);await layout();
  if(w===390)await shot('conclusions-introduction-mobile.png');
  await click('next');await ready();assert.equal(await state(),'ENVELOPE_CLOSED');await layout();
  assert.equal(await b.evaluate(`document.querySelector('.envelope-seal').getAttribute('aria-hidden')`),'true');
  assert.equal(await b.evaluate(`document.querySelector('.letter-sheet').hasAttribute('inert')`),true);
  if(w===390)await shot('conclusions-envelope-closed.png');
  await b.evaluate(`window.__frames=[];window.__trace=true;window.__start=performance.now();window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift'});function sample(){if(!__trace)return;const stage=document.querySelector('.letter-stage'),sheet=document.querySelector('.letter-sheet'),flap=document.querySelector('.envelope-flap');if(!stage)return;__frames.push({t:performance.now()-__start,phase:stage.dataset.openingPhase,rotation:new DOMMatrix(getComputedStyle(flap).transform).m22,y:new DOMMatrix(getComputedStyle(sheet).transform).m42,scale:new DOMMatrix(getComputedStyle(sheet).transform).m11,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,rects:[sheet,flap].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect().toJSON())});requestAnimationFrame(sample)}requestAnimationFrame(sample);for(let i=0;i<8;i++)document.querySelector('[data-conclusions-action=open]').click()`);
  assert.equal(await state(),'ENVELOPE_OPENING');
  if(w===390){
   await wait(()=>b.evaluate(`document.querySelector('.letter-stage').dataset.openingPhase==='flap'&&new DOMMatrix(getComputedStyle(document.querySelector('.envelope-flap')).transform).m22<.8`));await shot('conclusions-envelope-opening.png');
   await wait(()=>b.evaluate(`document.querySelector('.letter-stage').dataset.openingPhase==='extract'`));await delay(300);await shot('conclusions-letter-extraction.png');
  }
  await wait(async()=>await state()==='LETTER_READY');await letterReady();await layout();
  const frames=await b.evaluate('__trace=false;__frames');
  assert.ok(frames.at(-1).t>=2800&&frames.at(-1).t<5500,'Durata osservata '+frames.at(-1).t);
  assert.deepEqual([...new Set(frames.map(f=>f.phase))].filter(p=>p!=='closed'&&p!=='ready'),['seal','flap','extract','center','exit']);
  assert.ok(frames.some(f=>f.rotation<.8&&f.rotation>-.8));assert.ok(frames.some(f=>f.scale>.6&&f.scale<.99));
  for(const f of frames){assert.ok(f.sw<=w&&f.sh<=h+1);for(const r of f.rects)assert.ok(r.top>=-.5&&r.left>=-.5&&r.bottom<=h+.5&&r.right<=w+.5,JSON.stringify({phase:f.phase,r,w,h}))}
  assert.ok(await b.evaluate('__cls')<.01);assert.equal(await b.evaluate(`document.querySelector('.envelope-shell').hidden`),true);
  assert.equal(await b.evaluate(`document.querySelector('.letter-sheet').hasAttribute('inert')`),false);
  assert.equal(await b.evaluate(`document.querySelector('[data-conclusions-action=open]').hidden`),true);
  if(w===390)await shot('conclusions-letter-ready.png');
  await delay(200);assert.equal(await state(),'LETTER_READY');await click('previous');await ready();assert.equal(await state(),'INTRODUCTION');
  assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);pass('Intro, livelli 3D, cinque fasi, durata, no-scroll e ritorno '+w+'×'+h);
 }
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await click('next');await ready();
 await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});
 await b.evaluate(`document.querySelector('[data-conclusions-action=open]').focus()`);
 for(const type of ['keyDown','keyUp'])await b.send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown'?'\r':undefined});
 assert.equal(await state(),'LETTER_READY');await letterReady();assert.equal(await b.evaluate(`document.activeElement.matches('.personal-letter')`),true);await click('repeat');assert.equal(await state(),'LETTER_READY');await click('reset');await ready();assert.equal(await state(),'INTRODUCTION');pass('Movimento ridotto, tastiera, focus, ripetizione e reset');
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);pass('Storage principale e altre chiavi invariati');
 for(const base of ['http://127.0.0.1:4173/','http://127.0.0.1:4175/graduation-story-test/']){await navigate(b,base+'?conclusions=1','.cover-sheet,.resume-page');assert.equal(await b.evaluate(`!!document.querySelector('.conclusions-page')`),false)}
 for(const name of await readdir(new URL('../../dist/assets/',import.meta.url)))if(name.endsWith('.js')||name.endsWith('.css'))assert.equal(/Da aprire con il cuore|\.envelope-flap\b|conclusions-envelope/.test(await readFile(new URL('../../dist/assets/'+name,import.meta.url),'utf8')),false);
 pass('Preview esclusa dalle build root e sotto base path');assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli Conclusioni');
}finally{await b.close()}
