import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
const b=await connect('http://127.0.0.1:9223'),dev='http://127.0.0.1:5173/?conclusions=1';let count=0;
const delay=ms=>new Promise(r=>setTimeout(r,ms)),pass=s=>{count++;console.log('PASS '+s)};
async function wait(test){const end=Date.now()+14000;while(!await test()){if(Date.now()>end)throw Error('Timeout lifecycle Conclusioni');await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}}
const ready=()=>wait(()=>b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
const letterReady=()=>wait(()=>b.evaluate(`document.querySelector('.personal-letter')?.dataset.letterReady==='true'&&!document.querySelector('.personal-letter').inert`));
const state=()=>b.evaluate(`document.querySelector('#app').dataset.conclusionsState`);
const media=reduce=>b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
const click=id=>b.evaluate(`document.querySelector('[data-conclusions-action="${id}"]').click()`);
async function mount(){
 await navigate(b,dev,'main');await ready();
 await b.evaluate(`(async()=>{
  const {mountConclusionsPreview}=await import('/src/components/conclusions-preview.js');
  window.__readyCalls=0;
  window.__disposeConclusions=mountConclusionsPreview(document.querySelector('#app'),{
    onLetterReady({host}){if(!host.isConnected)throw Error('Host obsoleto');window.__readyCalls++}
  });
 })()`);
 await ready();
}
async function closed(){
 await media(true);await click('reset');await ready();await click('next');await ready();
 await b.evaluate('document.fonts.ready');
 await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});
 await delay(30);
 assert.equal(await state(),'ENVELOPE_CLOSED');
}
async function phase(name){await closed();await media(false);await click('open');await wait(()=>b.evaluate(`document.querySelector('.letter-stage')?.dataset.openingPhase===${JSON.stringify(name)}`))}
try{
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await media(true);await mount();
 const storage=await b.evaluate('JSON.stringify({...localStorage})');
 if(process.env.CONCLUSIONS_LIFECYCLE_TAIL!=='1'){
 await click('next');await ready();await click('open');assert.equal(await state(),'LETTER_READY');
 await b.evaluate(`for(let i=0;i<8;i++)document.querySelector('[data-conclusions-action=open]').click()`);assert.equal(await b.evaluate('__readyCalls'),1);
 await click('repeat');assert.equal(await b.evaluate('__readyCalls'),2);assert.equal(await state(),'LETTER_READY');pass('Una sola apertura/callback per comando, repeat intenzionale e foglio permanente');
 for(const name of ['seal','flap','extract','center','exit']){
  await phase(name);const before=await b.evaluate('__readyCalls');await click('reset');await ready();await delay(3100);
  assert.equal(await state(),'INTRODUCTION');assert.equal(await b.evaluate('__readyCalls'),before);
 }
 pass('Reset reale nelle cinque fasi: nessun completamento obsoleto');
 await closed();assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.envelope-seal')).opacity`),'1');assert.equal(await b.evaluate(`new DOMMatrix(getComputedStyle(document.querySelector('.envelope-flap')).transform).m22`),1);assert.equal(await b.evaluate(`document.querySelector('.envelope-shell').hidden`),false);
 await media(false);await click('open');await wait(()=>b.evaluate(`document.querySelector('.letter-stage').dataset.openingPhase==='flap'`));const before=await b.evaluate('__readyCalls');await click('previous');await ready();await delay(1800);assert.equal(await state(),'INTRODUCTION');assert.equal(await b.evaluate('__readyCalls'),before);pass('Ripristino di sigillo/lembo/foglio e Indietro durante apertura senza callback tardive');
 await phase('extract');await b.evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`);
 const matrix=await b.evaluate(`document.querySelector('.letter-sheet').style.transform`);await delay(350);assert.equal(await b.evaluate(`document.querySelector('.letter-sheet').style.transform`),matrix);
 await b.evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`);await wait(async()=>await state()==='LETTER_READY');pass('Sospensione/ripresa della sola timeline, senza duplicare eventi');
 await phase('flap');await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await wait(async()=>await state()==='LETTER_READY');await letterReady();
 assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1&&(()=>{const r=document.querySelector('.letter-sheet').getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()`),true);
 await click('reset');await ready();await b.evaluate(`document.documentElement.style.fontSize='200%'`);assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(e=>e.getBoundingClientRect().height>=44)`),true);await b.evaluate(`document.documentElement.style.removeProperty('font-size')`);pass('Resize durante rotazione: finale stabile; testo 200% con eccezione di scorrimento');
 }
 await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});
 await phase('extract');const preferenceChanged=Date.now();await media(true);await wait(async()=>await state()==='LETTER_READY');assert.ok(Date.now()-preferenceChanged<500,'Preferenza ridotta applicata entro 500 ms');pass('Cambio movimento ridotto durante estrazione: foglio definitivo e controlli disponibili');
 await phase('flap');await b.evaluate(`window.__oldConclusionsNodes=[...document.querySelectorAll('.envelope-seal,.envelope-flap,.letter-sheet')];__disposeConclusions();window.__afterDestroy=__oldConclusionsNodes.map(e=>e.getAttribute('style'))`);const calls=await b.evaluate('__readyCalls');await delay(3300);
 assert.equal(await state(),undefined);assert.equal(await b.evaluate(`document.querySelectorAll('.conclusions-page').length`),0);assert.equal(await b.evaluate('__readyCalls'),calls);assert.deepEqual(await b.evaluate('__oldConclusionsNodes.map(e=>e.getAttribute("style"))'),await b.evaluate('__afterDestroy'));pass('Destroy durante apertura: DOM, timeline e callback eliminati');
 await media(true);await mount();await phase('flap');
 const file=new URL('../../src/chapters/conclusions/wax-seal.js',import.meta.url),original=await readFile(file,'utf8');
 try{
  await b.evaluate(`window.__conclusionsHMR=true`);await writeFile(file,original+'\n// Temporary conclusions HMR fixture\n');let reloaded=false;
  for(let i=0;i<150;i++){try{reloaded=await b.evaluate(`!window.__conclusionsHMR&&document.querySelector('#app').dataset.conclusionsState==='INTRODUCTION'`);if(reloaded)break}catch{}await delay(100)}
  assert.equal(reloaded,true);await ready();assert.equal(await b.evaluate(`document.querySelectorAll('.conclusions-page').length`),1);assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),storage);pass('HMR reale durante apertura: nuova istanza unica e storage invariato');
 }finally{await writeFile(file,original)}
 const guard=await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__conclusionsStorageReads=0;Object.defineProperty(window,'localStorage',{configurable:true,get(){window.__conclusionsStorageReads++;throw Error('Storage non consentito nella preview')}})`});
 try{
  await media(true);await navigate(b,dev,'main');await ready();await click('next');await ready();await click('open');await wait(async()=>await state()==='LETTER_READY');
  assert.equal(await b.evaluate('__conclusionsStorageReads'),0);
  await letterReady();assert.equal(await b.evaluate(`document.querySelector('.letter-greeting').textContent`),'Amore mio,');
  assert.equal(await b.evaluate(`document.querySelectorAll('.signature-text,[data-signature]').length`),0);
  pass('Preview senza letture storage, lettera dimostrativa e nessuna firma');
 }finally{await b.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:guard.identifier})}
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli lifecycle Conclusioni');
}finally{await b.close()}
