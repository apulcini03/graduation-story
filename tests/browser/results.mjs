import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
const b=await connect('http://127.0.0.1:9223');let count=0;
const wait=async()=>{for(let i=0;i<200;i++){if(await b.evaluate(`!!document.querySelector('.experimental-page,.memory-page')&&!document.querySelector('.scene-host').hasAttribute('inert')`))return;await b.send('Page.captureScreenshot',{format:'jpeg',quality:1});await new Promise(r=>setTimeout(r,20))}throw Error('Timeout risultati')};
const click=async text=>{await b.evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent===${JSON.stringify(text)}).click()`);await wait()};
try{
 await navigate(b,'http://127.0.0.1:5173/?results=1','main');await b.evaluate(`localStorage.setItem('results-test-sentinel','keep');window.__storageBefore=JSON.stringify({...localStorage})`);const before=await b.evaluate('JSON.stringify({...localStorage})');
 for(const [w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await navigate(b,'http://127.0.0.1:5173/?results=1','main');await wait();
  for(let scene=0;scene<2;scene++){
   assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),scene?'Esito delle prove':'Risultati sperimentali');
   assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.experimental-closing')).color`),'rgb(11, 11, 13)');
   const layout=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,ok:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1,bad:[...document.querySelectorAll('.experimental-page p,.experimental-page h1,.experimental-page h2,button,svg')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5}).map(e=>e.textContent),touch:[...document.querySelectorAll('button')].every(e=>e.getBoundingClientRect().height>=44)})`);assert.equal(layout.ok,true,JSON.stringify(layout));assert.deepEqual(layout.bad,[]);assert.ok(layout.touch);
   if(w===390){const shot=await b.send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+(scene?'chapter-03-experimental-results-mobile.png':'chapter-03-introduction-mobile.png'),import.meta.url),Buffer.from(shot.data,'base64'))}
   await click('PROSEGUI');
  }
  assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),'Inizio del percorso');await click('Indietro');assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),'Esito delle prove');await click('Indietro');await click('Ripeti animazione');assert.equal(await b.evaluate(`document.activeElement.matches('.experimental-page')`),true);count++;console.log('PASS scene, layout, navigazione '+w+'x'+h);
 }
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),before);count++;console.log('PASS storage invariato');
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await click('PROSEGUI');assert.equal(await b.evaluate(`document.querySelector('.experimental-page').dataset.revealState`),'complete');await click('Ricomincia');count++;console.log('PASS movimento ridotto e reset');
 await b.evaluate(`(async()=>{const{mountResultsPreview}=await import('/src/components/results-preview.js');window.__disposeResults=mountResultsPreview(document.querySelector('#app'))})()`);await wait();await b.evaluate('__disposeResults()');assert.equal(await b.evaluate(`document.querySelectorAll('.experimental-page').length`),0);count++;console.log('PASS destroy');

 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await navigate(b,'http://127.0.0.1:5173/?results=1','main');
 for(let i=0;i<100;i++){if(await b.evaluate(`document.querySelector('.experimental-page')?.dataset.revealState==='revealing'`))break;await new Promise(r=>setTimeout(r,20))}
 await b.evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`);
 const opacity=await b.evaluate(`getComputedStyle(document.querySelector('h1')).opacity`);await new Promise(r=>setTimeout(r,250));assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('h1')).opacity`),opacity);
 await b.evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`);await wait();count++;console.log('PASS sospensione simulata e ripresa del reveal');
 await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});await b.evaluate(`document.documentElement.style.fontSize='200%'`);assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&r.height>=44})`),true);await b.evaluate(`document.documentElement.style.removeProperty('font-size')`);count++;console.log('PASS testo 200%, controlli integri e scorrimento accessibile');
 if(process.env.RESULTS_SKIP_HMR!=='1'){const file=new URL('../../src/components/results-preview.js',import.meta.url),source=await readFile(file,'utf8');
 try{await navigate(b,'http://127.0.0.1:5173/?results=1','main');await wait();await b.evaluate('window.__resultsHMR=true');await writeFile(file,source+'\n// HMR test\n');for(let i=0;i<100;i++){try{if(await b.evaluate(`!window.__resultsHMR&&!!document.querySelector('.experimental-page')`))break}catch{}await new Promise(r=>setTimeout(r,100))}await wait();assert.equal(await b.evaluate('window.__resultsHMR'),undefined);assert.equal(await b.evaluate(`document.querySelectorAll('.experimental-page').length`),1);count++;console.log('PASS HMR')}finally{await writeFile(file,source)}
 }
 await navigate(b,'http://127.0.0.1:4173/?results=1','.cover-sheet,.resume-page');assert.equal(await b.evaluate(`document.querySelector('.experimental-page')`),null);count++;console.log('PASS preview non attivabile in produzione');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli risultati');
}finally{await b.close()}
