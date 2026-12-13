import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { writeFile, readFile } from 'node:fs/promises';
import { connect, navigate } from './cdp.mjs';
const b=await connect('http://127.0.0.1:9223');let count=0;
const pass=s=>{count++;console.log('PASS '+s)};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(test){const end=Date.now()+15000;while(!await test()){if(Date.now()>end)throw Error('Timeout ricordi');await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}}
const ready=()=>until(()=>b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
const click=async text=>{await b.evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent===${JSON.stringify(text)}).click()`);await ready()};
async function layout(){const r=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.memory-frame,.memory-progress,h1,button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className),touch:[...document.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})})`);assert.ok(r.sw<=r.w&&r.sh<=r.h+1,JSON.stringify(r));assert.deepEqual(r.bad,[]);assert.ok(r.touch)}
const requests=[];
const server=createServer((req,res)=>{requests.push(req.url);const portrait=req.url.includes('portrait');const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${portrait?120:180}" height="${portrait?160:100}"><rect width="100%" height="100%" fill="#d5c7ab"/><rect x="10" y="10" width="30" height="30" fill="#806c46"/></svg>`;const respond=()=>{res.setHeader('Content-Type','image/svg+xml');res.end(req.url.includes('invalid')?'invalid image':svg)};if(req.url.includes('slow'))setTimeout(respond,900);else respond()});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const assetBase=`http://127.0.0.1:${server.address().port}/`;
try{
 await navigate(b,'http://127.0.0.1:5173/?results=1','main');await ready();const storage=await b.evaluate('JSON.stringify({...localStorage})');
 const titles=['Inizio del percorso','Impegno e studio','Voi due dentro il percorso','Crescita personale','Verso il traguardo'];
 for(const [w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await navigate(b,'http://127.0.0.1:5173/?results=1','main');await ready();await click('PROSEGUI');await click('PROSEGUI');
  for(let i=0;i<titles.length;i++){
   assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),titles[i]);await layout();assert.equal(await b.evaluate(`document.querySelector('.memory-progress p').textContent`),`${i+1}/5`);assert.equal(await b.evaluate(`document.querySelectorAll('.memory-dots span').length`),5);assert.equal(await b.evaluate(`document.querySelector('.memory-placeholder').getAttribute('role')`),'img');assert.equal(await b.evaluate(`document.querySelector('figcaption,.inside-page__text,.experimental-closing')`),null);
   assert.equal(await b.evaluate(`document.activeElement.matches('.memory-page')`),true);
   if(w===390){const shot=await b.send('Page.captureScreenshot',{format:'png'});await writeFile(new URL(`../../docs/screenshots/chapter-03-memory-0${i+1}-mobile.png`,import.meta.url),Buffer.from(shot.data,'base64'))}
   await click('PROSEGUI');
  }
  assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),'Valutazione complessiva');await click('PROSEGUI');assert.equal(await b.evaluate(`document.querySelector('[role=status].experimental-feedback').textContent`),'Anteprima dei risultati completata.');await layout();for(let i=0;i<6;i++)await click('Indietro');assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),'Esito delle prove');pass('Otto scene, placeholder, focus, limiti e no-scroll '+w+'x'+h);
 }
 assert.equal(await b.evaluate('JSON.stringify({...localStorage})'),storage);pass('Nessuna scrittura dei progressi');
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 // Geometric SVG fixtures live only in this temporary HTTP server, never in app assets.
 await b.evaluate(`(async()=>{const {mountResultsPreview}=await import('/src/components/results-preview.js');const {photographicMemories}=await import('/src/config/chapter-03.js');window.__memories=photographicMemories.map((m,i)=>({...m,image:i<4?'assets/images/chapter-03/test-'+['portrait','landscape','invalid','slow'][i]+'.svg':null,alt:'Geometria di test '+i,fit:i===1?'cover':'contain',focalPosition:'30% 60%'}));window.__disposeMemories=mountResultsPreview(document.querySelector('#app'),{memories:__memories,imageOptions:{base:${JSON.stringify(assetBase)}}})})()`);await ready();await click('PROSEGUI');await click('PROSEGUI');await until(()=>b.evaluate(`document.querySelector('.memory-page').dataset.imageState==='ready'`));
 assert.equal(await b.evaluate(`document.querySelector('.memory-picture img').naturalWidth`),120);assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.memory-picture img')).objectFit`),'contain');const bounds=await b.evaluate(`document.querySelector('.memory-frame').getBoundingClientRect().toJSON()`);
 await click('PROSEGUI');await until(()=>b.evaluate(`document.querySelector('.memory-page').dataset.imageState==='ready'`));assert.equal(await b.evaluate(`document.querySelector('.memory-picture img').naturalWidth`),180);assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.memory-picture img')).objectFit`),'cover');assert.equal(await b.evaluate(`document.querySelector('.memory-picture img').alt`),'Geometria di test 1');assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.memory-picture img')).objectPosition`),'30% 60%');assert.deepEqual(await b.evaluate(`document.querySelector('.memory-frame').getBoundingClientRect().toJSON()`),bounds);await layout();pass('Immagini verticali/orizzontali, contain/cover, alt, posizione focale e frame stabile');
 assert.equal(requests.filter(p=>p.includes('landscape')).length,1);pass('Preload condiviso senza richieste duplicate');
 await click('PROSEGUI');await until(()=>b.evaluate(`document.querySelector('.memory-page').dataset.imageState==='error'`));assert.equal(await b.evaluate(`!!document.querySelector('.memory-placeholder')`),true);await click('PROSEGUI');await click('PROSEGUI');await delay(1000);assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),titles[4]);assert.equal(await b.evaluate(`document.querySelector('.memory-page').dataset.imageState`),'placeholder');pass('Errore immagine non bloccante e nessuna callback obsoleta dopo cambio scena');
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await click('Ripeti animazione');assert.equal(await b.evaluate(`document.querySelector('.memory-page').dataset.revealState`),'complete');await click('Ricomincia');assert.equal(await b.evaluate(`document.querySelector('h1').textContent`),'Risultati sperimentali');pass('Movimento ridotto e reset');
 await b.evaluate('__disposeMemories()');assert.equal(await b.evaluate(`document.querySelector('.memory-page')`),null);pass('Destroy e cleanup delle scene');
 await navigate(b,'http://127.0.0.1:4173/?results=1','.cover-sheet,.resume-page');assert.equal(await b.evaluate(`document.querySelector('.memory-page')`),null);pass('Preview non attivabile in produzione');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli ricordi');
}finally{await b.close();await new Promise(r=>server.close(r))}
