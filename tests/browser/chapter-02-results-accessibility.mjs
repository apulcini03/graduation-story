import assert from 'node:assert/strict';
import {connect,navigate} from './cdp.mjs';
import {createArcadeJourney} from './arcade-journey.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createArcadeJourney(b);
async function tab(){await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})}
const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
try{
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');await b.evaluate('document.fonts.ready');
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await j.completeInitial();await j.win();
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await b.evaluate(`window.__shifts=[];window.__observer=new PerformanceObserver(list=>__shifts.push(...list.getEntries().map(e=>e.value)));__observer.observe({type:'layout-shift'});document.querySelector('[data-arcade-continue]').click()`);
 await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='CHAPTER_RESULTS'`));
 const until=Date.now()+300;while(Date.now()<until)await j.pump();
 await tab();assert.equal(await b.evaluate(`document.activeElement.matches('[data-chapter-proceed]')`),true);await tab();assert.equal(await b.evaluate(`document.activeElement.matches('[data-arcade-reset]')`),true);
 assert.equal(await b.evaluate(`(()=>{const before=document.activeElement;document.querySelector('[data-arcade-continue]').focus();return before===document.activeElement})()`),true);
 const colors=await b.evaluate(`(()=>{const p=document.querySelector('.chapter-02-results'),t=p.querySelector('h1'),button=p.querySelector('[data-chapter-proceed]');return [getComputedStyle(t).color,getComputedStyle(p).backgroundColor,getComputedStyle(button).color,getComputedStyle(button).backgroundColor].map(s=>s.match(/[0-9.]+/g).slice(0,3).map(Number))})()`);
 assert.ok(contrast(colors[0],colors[1])>=4.5);assert.ok(contrast(colors[2],colors[3])>=4.5);
 const shifts=await b.evaluate(`__shifts.reduce((a,b)=>a+b,0)`);assert.ok(shifts<=.001,'Layout shift '+shifts);await b.evaluate('__observer.disconnect()');
 await b.evaluate(`document.documentElement.style.fontSize='200%'`);await j.pump();assert.equal(await b.evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
 await b.evaluate(`document.querySelector('[data-arcade-reset]').scrollIntoView({block:'end'})`);assert.equal(await b.evaluate(`(()=>{const r=document.querySelector('[data-arcade-reset]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1})()`),true);
 await b.evaluate(`document.documentElement.style.fontSize='';document.querySelector('[data-arcade-reset]').click();scrollTo(0,0)`);await j.layout();assert.deepEqual(b.errors,[]);
 console.log('PASS Tastiera, contrasto >=4.5, controlli nascosti esclusi, CLS '+shifts+' e testo ingrandito accessibile');
 await j.completeInitial();await j.win();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);
 await j.wait(async()=>await b.evaluate(`document.querySelector('.arcade-experience').dataset.returnPhase==='PAPER'`));
 await b.evaluate(`document.querySelector('[data-arcade-reset]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);await j.delay(1800);
 assert.equal(await b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation`),'GAMEPLAY');assert.equal((await j.game()).status,'PLAYING');assert.equal((await j.motion()).moving,false);
 assert.equal(await b.evaluate(`document.querySelector('.chapter-02-results').hidden`),true);assert.equal(await b.evaluate(`document.querySelector('.virtual-console').hasAttribute('inert')`),false);assert.equal(await b.evaluate(`document.querySelector('.inventory-counter').textContent`),'0/3');assert.deepEqual(b.errors,[]);
 console.log('PASS Reset del controller durante ritorno reale: nuova partita e nessuna callback tardiva');
 console.log('SUCCESS 2 controlli accessibilita e reset reale');
}finally{await b.close()}
