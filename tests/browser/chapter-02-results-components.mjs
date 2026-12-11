import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createArcadeJourney(b);
let count=0;const pass=s=>{count++;console.log('PASS '+s)};
async function mount(){await b.evaluate(`(async()=>{
 const [{createArcadeOutcome},{createVirtualConsole},{consoleContent,arcadeOutcomeContent}]=await Promise.all([import('/src/components/arcade-outcome/arcade-outcome.js'),import('/src/components/virtual-console/virtual-console.js'),import('/src/config/chapter-02.js')]);
 const host=document.createElement('div');host.className='arcade-experience';const ui=createVirtualConsole(consoleContent),page=ui.element,reset=document.createElement('button');reset.textContent='Ricomincia';reset.className='button button--secondary';reset.dataset.arcadeReset='';page.append(reset);host.append(page);document.querySelector('#app').replaceChildren(host);
 window.__narrative=[];window.__fixture={host,page,reset,outcome:createArcadeOutcome(page.querySelector('.console-screen'),page.querySelector('.arcade-feedback'),arcadeOutcomeContent,()=>{},busy=>reset.disabled=busy,{host,consoleElement:page,resetControl:reset,isCompleted:()=>true,onChapterComplete:e=>__narrative.push(e)})};
})()`)}
async function ready(){await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.evaluate(`__fixture.outcome.showVictory({position:{x:6,y:5}})`);assert.equal(await b.evaluate(`__fixture.host.dataset.presentation`),'VICTORY_READY');await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})}
const state=()=>b.evaluate('__fixture.host.dataset.presentation');
async function begin(){await ready();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`)}
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1','.virtual-console');await b.evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');mountArcadePreview(document.querySelector('#app'))()})()`);await mount();
 for(const phase of ['OUT','PAPER','REVEAL']){
  await begin();await j.wait(async()=>await b.evaluate(`__fixture.host.dataset.returnPhase==='${phase}'`));await b.evaluate('__fixture.outcome.reset()');assert.equal(await state(),'GAMEPLAY');await j.delay(1700);assert.equal(await state(),'GAMEPLAY');assert.equal(await b.evaluate(`__fixture.page.hidden`),false);assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hidden`),true);assert.equal(await b.evaluate('__narrative.length'),0);
 }pass('Reset nelle tre fasi di ritorno: console ripristinata e callback obsolete eliminate');
 await begin();await j.wait(async()=>await b.evaluate(`__fixture.host.dataset.returnPhase==='PAPER'`));await b.evaluate(`window.dispatchEvent(new Event('blur'))`);await j.delay(900);assert.equal(await state(),'RETURN_TRANSITION');await b.evaluate(`window.dispatchEvent(new Event('focus'))`);await j.wait(async()=>await state()==='CHAPTER_RESULTS');pass('Sospensione e ripresa della sola transizione narrativa');
 await b.evaluate('__fixture.outcome.reset()');await begin();await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await j.wait(async()=>await state()==='CHAPTER_RESULTS');assert.equal(await b.evaluate(`document.documentElement.scrollHeight<=innerHeight+1`),true);pass('Resize durante ritorno: risultato completo senza scrolling');
 await b.evaluate('__fixture.outcome.reset()');await begin();await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await j.wait(async()=>await state()==='CHAPTER_RESULTS');assert.equal(await b.evaluate(`document.querySelector('[data-chapter-proceed]').disabled`),false);pass('Cambio a movimento ridotto completa la transizione una volta');
 await b.evaluate('__fixture.outcome.reset()');await begin();await j.wait(async()=>await b.evaluate(`__fixture.host.dataset.returnPhase==='REVEAL'`));await b.evaluate('__fixture.outcome.destroy()');await j.delay(1800);assert.equal(await b.evaluate(`document.querySelectorAll('.chapter-02-results,.victory-overlay,.arcade-continue').length`),0);assert.equal(await b.evaluate('__narrative.length'),0);pass('Destroy durante reveal: nessun elemento o callback residuo');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli lifecycle conclusione');
}finally{await b.close()}
