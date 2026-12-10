import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
// Actual Vite invalidation, with byte-for-byte restoration even if the check fails.
const file=new URL('../../src/components/virtual-console/virtual-console.js',import.meta.url),original=await readFile(file,'utf8');
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');
try{
 await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1','.virtual-console');
 await b.evaluate(`document.querySelector('[data-direction=LEFT]').click()`);
 await b.send('Page.captureScreenshot');await b.send('Emulation.setDeviceMetricsOverride',{width:375,height:667,mobile:true,deviceScaleFactor:1});
 let stopped=false,needsCommand=false;const resizeEnd=Date.now()+8000;
 while(Date.now()<resizeEnd){await b.send('Page.captureScreenshot',{format:'jpeg',quality:1,clip:{x:0,y:0,width:1,height:1,scale:1}});await new Promise(r=>setTimeout(r,30));const m=await b.evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);if(m.pickup){needsCommand=true;continue}if(needsCommand){await b.evaluate(`document.querySelector('[data-direction=LEFT]').click()`);needsCommand=false;continue}if(!m.moving){assert.equal(m.paused,false);assert.deepEqual(m.logical,{x:1,y:5});stopped=true;break}}
 assert.ok(stopped,'Movimento non concluso dopo resize');assert.equal(await b.evaluate(`document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1`),true);console.log('PASS Resize durante movimento: traiettoria, collisione e no-scroll preservati');
 await b.evaluate(`document.querySelector('[data-arcade-reset]').click();window.__beforeHMR=true;document.querySelector('[data-direction=LEFT]').click()`);

 await writeFile(file,original+'\n// Temporary HMR lifecycle verification.\n');
 const end=Date.now()+15000;let ready=false;
 while(Date.now()<end){try{ready=await b.evaluate(`!window.__beforeHMR&&!!document.querySelector('.virtual-console')?.dataset.motion`);if(ready)break}catch{}await new Promise(r=>setTimeout(r,100))}
 assert.ok(ready,'HMR non ha rimontato la console');
 const state=await b.evaluate(`JSON.parse(document.querySelector('.virtual-console').dataset.motion)`);
 assert.equal(state.moving,false);assert.equal(state.paused,false);assert.deepEqual(state.logical,{x:6,y:5});
 assert.equal(await b.evaluate(`document.querySelectorAll('.virtual-console').length`),1);
 assert.deepEqual(b.errors,[]);console.log('PASS HMR reale: nuovo componente unico, posizione iniziale e nessun movimento residuo');
}finally{await writeFile(file,original);await b.close()}
