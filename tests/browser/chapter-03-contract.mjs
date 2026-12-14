import assert from 'node:assert/strict';
import {readdir,readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {resolve,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {connect,navigate} from './cdp.mjs';
import {chapter02Fixture} from '../helpers/chapter-02-progress.js';
const b=await connect('http://127.0.0.1:9223');let count=0;
const pass=s=>{count++;console.log('PASS '+s)};
const mainKey='graduation-story:progress:v1',dev='http://127.0.0.1:5173/';
async function wait(expression){for(let i=0;i<500;i++){if(await b.evaluate(expression))return;await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await new Promise(r=>setTimeout(r,20))}throw Error('Timeout contratto preview')}
try{
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 await navigate(b,dev,'main');
 for(const checkpoint of ['VICTORY_READY','CHAPTER_RESULTS']){
  const f=chapter02Fixture(checkpoint);
  await b.evaluate(`localStorage.setItem('${mainKey}',${JSON.stringify(JSON.stringify(f.progress))});localStorage.setItem('${mainKey}:quiz:v1',${JSON.stringify(JSON.stringify(f.quiz))})`);
  await navigate(b,dev,'.resume-page');await b.evaluate(`document.querySelector('.resume-page button').click()`);
  await wait(`document.querySelector('.arcade-experience')?.dataset.presentation==='${checkpoint}'&&!document.querySelector('.scene-host').hasAttribute('inert')`);
  assert.equal(await b.evaluate(`!!document.querySelector('[data-chapter-id=chapter-03],.chapter-three-story')`),false);
  assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('${mainKey}')).unlocked.includes('chapter-03-01')`),false);
 }
 pass('Vittoria logica e verbale II prima di Prosegui non autorizzano III');
 for(const [width,height]of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});
  const f=chapter02Fixture('COMPLETED');
  await b.evaluate(`localStorage.setItem('${mainKey}',${JSON.stringify(JSON.stringify(f.progress))});localStorage.setItem('${mainKey}:quiz:v1',${JSON.stringify(JSON.stringify(f.quiz))})`);
  await navigate(b,dev,'.resume-page');await b.evaluate(`document.querySelector('.resume-page button').click()`);
  await wait(`!!document.querySelector('.chapter-three-story')&&!document.querySelector('.scene-host').hasAttribute('inert')`);
  await b.evaluate('document.fonts.ready');
  await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});
  const geometry=await b.evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.chapter-three-story button,.chapter-three-story p')].filter(e=>{const r=e.getBoundingClientRect();return r.top<0||r.bottom>innerHeight+.5||r.left<0||r.right>innerWidth+.5}).map(e=>({text:e.textContent,rect:e.getBoundingClientRect().toJSON()}))})`);
  assert.ok(geometry.sw<=geometry.w&&geometry.sh<=geometry.h+1&&geometry.bad.length===0,'Pagina successiva '+JSON.stringify(geometry));
  await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);
  await wait(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='chapter-03-02'&&!document.querySelector('.scene-host').hasAttribute('inert')`);
  await b.evaluate(`document.querySelector('[data-navigation=previous]').click()`);
  await wait(`!!document.querySelector('.chapter-three-story')&&!document.querySelector('.scene-host').hasAttribute('inert')`);
 }
 pass('Migrazione dei progressi STEP 10, ripresa diretta e navigazione III sulle sei viewport');
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 const before=await b.evaluate(`localStorage.getItem('${mainKey}')`),quiz=await b.evaluate(`localStorage.getItem('${mainKey}:quiz:v1')`);
 for(const [query,selector]of [['design','.ds-preview'],['navigation','[data-scene-id],.resume-page'],['arcade','.virtual-console'],['results','.experimental-page'],['conclusions','.conclusions-introduction']]){
  await navigate(b,dev+'?'+query+'=1','main');await wait(`!!document.querySelector(${JSON.stringify(selector)})`);
  assert.equal(await b.evaluate(`localStorage.getItem('${mainKey}')`),before);
  assert.equal(await b.evaluate(`localStorage.getItem('${mainKey}:quiz:v1')`),quiz);
 }
 pass('Cinque preview disponibili e progressi principali invariati');
 await navigate(b,dev+'?results=1','main');await wait(`!!document.querySelector('[data-navigation=next]')&&!document.querySelector('.scene-host').inert`);
 await b.evaluate(`document.querySelector('[data-navigation=next]').focus()`);
 await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
 await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 await wait(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='chapter-03-02'&&!document.querySelector('.scene-host').hasAttribute('inert')`);
 assert.equal(await b.evaluate(`document.activeElement.matches('.experimental-page')`),true);
 assert.equal(await b.evaluate(`localStorage.getItem('${mainKey}')`),before);
 pass('Tastiera e focus nella preview senza modificare il checkpoint principale');
 if(process.env.STORY_BASE_DIST){
  const fixture=await mkdtemp(resolve(process.env.STORY_BASE_DIST,'assets/images/chapter-03/fixture-'));
  try{
   for(const [name,w,h]of [['portrait',120,160],['landscape',180,100]])await writeFile(resolve(fixture,name+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#d5c7ab"/></svg>`);
   const prefix='assets/images/chapter-03/'+basename(fixture)+'/';
   const sizes=await b.evaluate(`(async()=>{const {createMemoryImages}=await import('/src/chapters/chapter-03/memory-images.js');const cache=createMemoryImages({base:'http://127.0.0.1:4175/graduation-story-test/'});try{const images=await Promise.all(['portrait','landscape'].map(name=>cache.load(${JSON.stringify(prefix)}+name+'.svg')));return images.map(i=>[i?.naturalWidth,i?.naturalHeight])}finally{cache.destroy()}})()`);
   assert.deepEqual(sizes,[[120,160],[180,100]]);pass('Loader condiviso: immagini temporanee verticali e orizzontali servite sotto base path');
  }finally{await rm(fixture,{recursive:true})}
 }
 for(const base of ['http://127.0.0.1:4173/','http://127.0.0.1:4175/graduation-story-test/']){
  for(const query of ['design','navigation','arcade','results','conclusions']){
   await navigate(b,base+'?'+query+'=1','.cover-sheet,.resume-page');
   assert.equal(await b.evaluate(`!!document.querySelector('.results-preview,.ds-preview,.virtual-console,[data-navigation=preview]')`),false);
  }
 }
 pass('Preview non attivabili in entrambe le build root e sotto base path');
 const bundles=[new URL('../../dist/assets/',import.meta.url)];
 if(process.env.STORY_BASE_DIST)bundles.push(pathToFileURL(resolve(process.env.STORY_BASE_DIST,'assets')+'/'));
 for(const dir of bundles){
  for(const name of await readdir(dir))if(name.endsWith('.js'))assert.equal(/Anteprima dei risultati completata|demo-intro-01|Simula completamento/.test(await readFile(new URL(name,dir),'utf8')),false,'Fixture o controlli preview nel bundle '+name);
 }
 pass('Bundle senza controlli e fixture dimostrative');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli contratto Capitolo III');
}finally{await b.close()}
