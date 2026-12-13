import assert from 'node:assert/strict';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
const b=await connect('http://127.0.0.1:9223');let count=0;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(test){const end=Date.now()+14000;while(!await test()){if(Date.now()>end)throw Error('Timeout accessibilità lettera');await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await delay(20)}}
const ready=()=>wait(()=>b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').inert`));
const letterReady=()=>wait(()=>b.evaluate(`document.querySelector('.personal-letter')?.dataset.letterReady==='true'&&!document.querySelector('.personal-letter').inert`));
async function key(key,code=key,value=13){for(const type of ['keyDown','keyUp'])await b.send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:value,text:type==='keyDown'&&key==='Enter'?'\r':undefined})}
try{
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 for(const [width,height]of [[320,568],[390,844]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});await navigate(b,'http://127.0.0.1:5173/?conclusions=1','main');await ready();
  await b.evaluate(`document.querySelector('[data-conclusions-action=next]').focus()`);await key('Enter');await ready();await b.evaluate(`document.querySelector('[data-conclusions-action=open]').focus()`);await key('Enter');await letterReady();
  await b.evaluate(`document.querySelector('[data-letter-next]').focus()`);await key('Enter');await letterReady();assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),'2');assert.equal(await b.evaluate(`document.activeElement.matches('.personal-letter')`),true);
  await key('Tab','Tab',9);assert.equal(await b.evaluate(`document.activeElement.hasAttribute('data-letter-previous')`),true);assert.ok(await b.evaluate(`parseFloat(getComputedStyle(document.activeElement).outlineWidth)>0`));await key(' ','Space',32);await letterReady();assert.equal(await b.evaluate(`document.querySelector('.personal-letter').dataset.page`),'1');
  assert.equal(await b.evaluate(`document.querySelectorAll('.letter-sheet').length`),1);assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1`),true);
  if(width===320){const shot=await b.send('Page.captureScreenshot',{format:'png'});await writeFile('/private/tmp/step122/letter-320-review.png',Buffer.from(shot.data,'base64'))}
  count++;console.log('PASS Invio, Tab, Spazio, focus visibile e lettera leggibile '+width+'×'+height);
 }
 for(const base of ['http://127.0.0.1:4173/','http://127.0.0.1:4175/graduation-story-test/']){
  await navigate(b,base+'?conclusions=1','.cover-sheet,.resume-page');assert.equal(await b.evaluate(`!!document.querySelector('.personal-letter,.conclusions-page')`),false);
  assert.ok(!b.failed.some(r=>r.url?.startsWith(base)&&/fonts/.test(r.url)));
 }
 for(const dir of [new URL('../../dist/assets/',import.meta.url),new URL('file:///private/tmp/step122/base-dist/assets/')]){
  for(const name of await readdir(dir))if(/\.(css|js)$/.test(name))assert.doesNotMatch(await readFile(new URL(name,dir),'utf8'),/\.personal-letter|\.letter-measure-box|Questo è un paragrafo dimostrativo|Anteprima delle Conclusioni completata\./);
 }
 count++;console.log('PASS Produzione root/base: preview e lettera escluse, font locali disponibili');
 assert.deepEqual(b.errors,[]);console.log('SUCCESS '+count+' controlli accessibilità e produzione lettera');
}finally{await b.close()}
