import assert from 'node:assert/strict';
import { writeFile, readdir, readFile } from 'node:fs/promises';
import { connect, navigate } from './cdp.mjs';
import { arcadeConfig } from '../../src/config/chapter-02.js';
import { DIRECTIONS, neighbors } from '../../src/chapters/chapter-02/arcade-map.js';
// Geometry-only checks use settled layout, without concurrent screenshot paints during resize.
delete process.env.COVER_FRAME_HEARTBEAT;
const b = await connect(process.env.ARCADE_CDP || 'http://127.0.0.1:9222'), { send, evaluate } = b;
const settled = 'new Promise(r=>setTimeout(r,150))';
let count = 0;
const pass = message => { count++; console.log('PASS '+message); };
const position = async () => evaluate(`document.querySelector('.arcade-debug').textContent`);
async function layout() {
  const measured = await evaluate(`({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bad:[...document.querySelectorAll('.arcade-preview header,.arcade-preview canvas,.arcade-preview output,.arcade-preview button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.tagName),canvas:(()=>{const c=document.querySelector('.arcade-board canvas'),r=c.getBoundingClientRect();return [c.width,c.height,r.width,r.height,c.getContext('2d').imageSmoothingEnabled]})()})`);
  assert.ok(measured.sw<=measured.w&&measured.sh<=measured.h+1,JSON.stringify(measured));assert.deepEqual(measured.bad,[]);
  const [w,h,cw,ch,smooth]=measured.canvas;assert.equal(w,208);assert.equal(h,176);assert.ok(Math.abs(cw/ch-w/h)<.001);assert.equal(smooth,false);
}
try {
  await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1&step=1','.arcade-preview');
  const storage = await evaluate(`JSON.stringify({...localStorage})`);
  for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});await new Promise(r=>setTimeout(r,500));await evaluate(`(async()=>{const deadline=performance.now()+5000;while(innerWidth!==${width}||innerHeight!==${height}){if(performance.now()>deadline)throw Error('Viewport non stabilizzata');await new Promise(r=>setTimeout(r,20))}})()`);await evaluate(settled);await layout();
    assert.equal(await evaluate(`[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&(!!e.getAttribute('aria-label')||e.textContent.trim().length>0)})`),true);
    pass('Canvas proporzionato, controlli accessibili e no-scroll '+width+'x'+height);
  }
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await new Promise(r=>setTimeout(r,500));await evaluate(`(async()=>{const deadline=performance.now()+5000;while(innerWidth!==390||innerHeight!==844){if(performance.now()>deadline)throw Error('Viewport non stabilizzata');await new Promise(r=>setTimeout(r,20))}})()`);await evaluate(settled);
  async function shot(name){const r=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/'+name,import.meta.url),Buffer.from(r.data,'base64'))}
  await shot('arcade-mobile-initial.png');
  await evaluate(`document.querySelector('[data-direction="UP"]').click()`);assert.match(await position(),/X 6 · Y 5.*Mosse 0/);
  await evaluate(`document.querySelector('[data-direction="LEFT"]').focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37,autoRepeat:true});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});assert.match(await position(),/X 5 · Y 5.*Mosse 1/);
  const point=await evaluate(`(()=>{const r=document.querySelector('[data-direction="LEFT"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await evaluate(settled);assert.match(await position(),/X 4 · Y 5.*Mosse 2/);await shot('arcade-mobile-movement.png');pass('Collisioni, tastiera senza repeat e touch reale via CDP');
  await evaluate(`document.querySelector('[data-arcade-reset]').click()`);assert.match(await position(),/X 6 · Y 5.*Mosse 0/);
  const route=[],visited=new Set(),traversed=new Set(),reverse={UP:'DOWN',DOWN:'UP',LEFT:'RIGHT',RIGHT:'LEFT'};
  function walk(cell){visited.add(`${cell.x},${cell.y}`);for(const next of neighbors(arcadeConfig.map,cell)){const edge=[`${cell.x},${cell.y}`,`${next.x},${next.y}`].sort().join('|');if(traversed.has(edge))continue;traversed.add(edge);const dir=Object.keys(DIRECTIONS).find(d=>cell.x+DIRECTIONS[d].x===next.x&&cell.y+DIRECTIONS[d].y===next.y);route.push(dir);walk(next);route.push(reverse[dir])}}
  walk({x:6,y:5});
  const reached=await evaluate(`(()=>{const seen=new Set();for(const d of ${JSON.stringify(route)}){document.querySelector('[data-direction="'+d+'"]').click();seen.add(document.querySelector('output').textContent.split(' · ').slice(0,2).join(','))}return seen.size})()`);assert.equal(reached,69);assert.equal(traversed.size,78);await layout();pass('Esplorazione delle 69 celle e di tutti i 78 collegamenti, circuiti e reset');
  await evaluate(`document.activeElement.blur();document.body.tabIndex=-1;document.body.focus()`);const before=await position();await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});assert.equal(await position(),before);pass('Tastiera confinata al gioco');
  assert.equal(await evaluate(`JSON.stringify({...localStorage})`),storage);pass('Nessuna scrittura nei progressi');
  await evaluate(`document.documentElement.style.fontSize='200%'`);await evaluate(settled);assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);await evaluate(`document.documentElement.style.removeProperty('font-size')`);
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await evaluate(settled);await layout();pass('Movimento ridotto e testo ingrandito');
  const cleanup=await evaluate(`(async()=>{const {mountArcadePreview}=await import('/src/components/arcade-preview/arcade-preview.js');const root=document.querySelector('#app');const firstDispose=mountArcadePreview(root);const firstPage=root.querySelector('.arcade-preview');const dispose=mountArcadePreview(root);firstPage.querySelector('[data-direction=LEFT]').click();const staleUnchanged=firstPage.querySelector('output').textContent.includes('Mosse 0');firstDispose();const page=document.querySelector('.arcade-preview'),button=page.querySelector('[data-direction="LEFT"]');dispose();button.click();window.dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,20));return staleUnchanged&&!firstPage.isConnected&&!page.isConnected&&page.querySelector('output').textContent.includes('Mosse 0')})()`);assert.equal(cleanup,true);pass('Montaggio unico e destroy idempotente: listener e observer rimossi');
  for(const file of await readdir(new URL('../../dist/assets/',import.meta.url)))if(/\.(js|css)$/.test(file)){const source=await readFile(new URL('../../dist/assets/'+file,import.meta.url),'utf8');assert.doesNotMatch(source,/arcade-preview|Mappa arcade|Missione: Dottoressa/)}
  await navigate(b,'http://127.0.0.1:4173/?arcade=1','.cover-sheet,.resume-page');assert.equal(await evaluate(`document.querySelector('.arcade-preview')`),null);assert.ok(await evaluate(`document.querySelector('.cover-sheet,.resume-page')`));pass('Preview e contenuti arcade esclusi dalla produzione');
  assert.deepEqual(b.errors,[]);pass('Nessun errore JavaScript/console');console.log('SUCCESS '+count+' controlli arcade');
} finally { await b.close(); }
