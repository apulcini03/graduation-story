import assert from 'node:assert/strict';
import {writeFile,readdir,readFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
import {personalLetter} from '../../src/config/conclusions.js';
import {letterBlocks} from '../../src/chapters/conclusions/letter-content.js';
const b=await connect('http://127.0.0.1:9223'),dev='http://127.0.0.1:5173/?conclusions=1',blocks=letterBlocks(personalLetter);let count=0;
const delay=ms=>new Promise(r=>setTimeout(r,ms)),pass=s=>{count++;console.log('PASS '+s)};
async function wait(test){const end=Date.now()+16000;while(!await test()){if(Date.now()>end)throw Error('Timeout lettera');await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}}
const ready=()=>wait(()=>b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
const letterReady=()=>wait(()=>b.evaluate(`document.querySelector('.personal-letter')?.dataset.letterReady==='true'&&!document.querySelector('.personal-letter').inert`));
const media=reduce=>b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
async function click(action){await b.evaluate(`document.querySelector('[data-conclusions-action="${action}"]').click()`);await ready()}
async function open(){await click('next');await b.evaluate(`window.__extractedSheet=document.querySelector('.letter-sheet');document.querySelector('[data-conclusions-action=open]').click()`);await letterReady()}
async function turn(direction){await b.evaluate(`document.querySelector('[data-letter-${direction}]').click()`);await letterReady()}
async function shot(name){const r=await b.send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
async function layout(){const result=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,paper:document.querySelector('.letter-sheet').getBoundingClientRect().toJSON(),body:[document.querySelector('.personal-letter>.letter-body').clientHeight,document.querySelector('.personal-letter>.letter-body').scrollHeight],bad:[...document.querySelectorAll('.personal-letter>.letter-body>.letter-block,button,.letter-number')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.top<-.5||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5}).map(e=>e.className),touch:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})})`);assert.ok(result.sw<=result.w&&result.sh<=result.h+1,JSON.stringify(result));assert.deepEqual(result.bad,[]);assert.ok(result.body[1]<=result.body[0]+1,JSON.stringify(result));assert.ok(result.touch);assert.ok(result.paper.width<=480&&result.paper.top>=0&&result.paper.bottom<=result.h+.5)}
try{
 await media(true);await navigate(b,dev,'main');await ready();const storage=await b.evaluate('JSON.stringify({...localStorage})');
 for(const [w,h]of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await navigate(b,dev,'main');await ready();
  await open();assert.equal(await b.evaluate(`__extractedSheet===document.querySelector('.letter-sheet')`),true);assert.equal(await b.evaluate(`document.querySelectorAll('.letter-sheet').length`),1);
  assert.equal(await b.evaluate(`document.fonts.check('400 18px "Cormorant Garamond"')`),true);assert.equal(await b.evaluate(`document.activeElement.matches('.personal-letter')`),true);
  const total=Number(await b.evaluate(`document.querySelector('.personal-letter').dataset.total`));assert.ok(total>1);
  const fragments=[];
  for(let i=0;i<total;i++){
   await layout();assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),String(i+1));
   fragments.push(...await b.evaluate(`[...document.querySelectorAll('.personal-letter>.letter-body>.letter-block')].map(e=>({block:Number(e.dataset.block),start:Number(e.dataset.start),end:Number(e.dataset.end),text:e.textContent}))`));
   if(w===390&&i===0)await shot('conclusions-letter-first-page.png');if(w===390&&i===Math.floor(total/2))await shot('conclusions-letter-intermediate-page.png');if(w===390&&i===total-1)await shot('conclusions-letter-last-page.png');
   if(i<total-1)await turn('next');
  }
  for(let n=0;n<blocks.length;n++){const pieces=fragments.filter(f=>f.block===n);assert.equal(pieces.map(f=>f.text).join(''),blocks[n].text);for(let i=1;i<pieces.length;i++)assert.equal(pieces[i].start,pieces[i-1].end)}
  if(w===390)assert.ok(await b.evaluate(`document.querySelector('.personal-letter>.letter-body>p').getBoundingClientRect().height>=parseFloat(getComputedStyle(document.querySelector('.personal-letter')).lineHeight)*1.8`));
  assert.equal(await b.evaluate(`document.querySelector('[data-letter-next]').textContent`),'PROSEGUI');await turn('next');assert.equal(await b.evaluate(`document.querySelector('.letter-feedback').textContent`),'Anteprima delle Conclusioni completata.');if(w===390)await shot('conclusions-letter-completed-preview.png');
  await turn('previous');assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),String(total-1));
  assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),storage);pass('Impaginazione reale, integrità totale, lettura, focus, completamento e no-scroll '+w+'×'+h+' ('+total+' pagine)');
 }
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await navigate(b,dev,'main');await ready();await open();await turn('next');
 const anchor=await b.evaluate(`({block:Number(document.querySelector('.personal-letter>.letter-body>.letter-block').dataset.block),offset:Number(document.querySelector('.personal-letter>.letter-body>.letter-block').dataset.start)})`);
 await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await delay(150);await letterReady();await layout();
 assert.ok(await b.evaluate(`[...document.querySelectorAll('.personal-letter>.letter-body>.letter-block')].some(e=>Number(e.dataset.block)===${anchor.block}&&Number(e.dataset.start)<=${anchor.offset}&&Number(e.dataset.end)>${anchor.offset})`));pass('Resize: posizione di lettura conservata tramite offset del contenuto');
 while(Number(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`))>1)await turn('previous');
 await b.evaluate(`document.querySelector('[data-letter-previous]').click()`);await wait(()=>b.evaluate(`document.querySelector('#app').dataset.conclusionsState==='ENVELOPE_CLOSED'`));assert.equal(await b.evaluate(`document.querySelector('#app').dataset.conclusionsState`),'ENVELOPE_CLOSED');assert.equal(await b.evaluate(`document.querySelector('.personal-letter')`),null);
 await b.evaluate(`document.querySelector('[data-conclusions-action=open]').click()`);await letterReady();assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),'1');pass('Ritorno alla busta e riapertura dello stesso foglio');
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await click('reset');await ready();await click('next');await media(false);
 await b.evaluate(`window.__extractedSheet=document.querySelector('.letter-sheet');window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift'});window.__prematureText=false;window.__watchOpening=true;window.__openingTime=performance.now();function watch(){if(!__watchOpening)return;if(document.querySelector('#app').dataset.conclusionsState==='ENVELOPE_OPENING'&&document.querySelector('.personal-letter'))__prematureText=true;requestAnimationFrame(watch)}watch();document.querySelector('[data-conclusions-action=open]').click()`);
 await wait(()=>b.evaluate(`document.querySelector('#app').dataset.conclusionsState==='LETTER_READY'`));assert.equal(await b.evaluate('__prematureText'),false);assert.ok(await b.evaluate('performance.now()-__openingTime')>=2800);await letterReady();await layout();assert.ok(await b.evaluate('__cls')<.01);assert.equal(await b.evaluate('__watchOpening=false;__extractedSheet===document.querySelector(".letter-sheet")'),true);
 assert.equal(await b.evaluate(`document.querySelectorAll('.letter-sheet').length`),1);
 await b.evaluate(`window.__pageTrace=[];window.__tracePage=true;function tracePage(){if(!__tracePage)return;__pageTrace.push({opacity:Number(getComputedStyle(document.querySelector('.personal-letter>.letter-body')).opacity),h:document.querySelector('.letter-sheet').getBoundingClientRect().height});requestAnimationFrame(tracePage)}tracePage();for(let i=0;i<8;i++)document.querySelector('[data-letter-next]').click()`);await letterReady();
 const trace=await b.evaluate('__tracePage=false;__pageTrace');assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),'2');assert.ok(trace.some(f=>f.opacity>0&&f.opacity<1));assert.ok(trace.every(f=>Math.abs(f.h-trace[0].h)<.5));pass('Apertura invariata, contenuto assente durante estrazione e transizione singola sul foglio stabile');
 await media(true);await turn('previous');assert.equal(await b.evaluate(`document.activeElement.matches('.personal-letter')`),true);
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli lettera');
}finally{await b.close()}
