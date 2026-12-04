import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { connect, settled, coverCompleted, navigate } from './cdp.mjs';

const browser = await connect(process.env.COVER_CDP_URL);
const { send, evaluate } = browser;
await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.removeItem('graduation-story:progress:v1'); localStorage.removeItem('graduation-story:progress:v1:quiz:v1'); } catch {}" });
const dev = process.env.COVER_DEV_URL || 'http://127.0.0.1:5173/';
const production = process.env.COVER_PREVIEW_URL || 'http://127.0.0.1:4173/';
const project = new URL('../../', import.meta.url);
const results = [];
function pass(name, detail) { results.push({ name, detail }); console.log(`PASS ${name}`); }
async function wait(condition) {
  await evaluate(`(async()=>{const end=performance.now()+14000;while(!(${condition})){if(performance.now()>end)throw Error('Timeout apertura: '+${JSON.stringify(condition)});await new Promise(r=>requestAnimationFrame(r));}})()`);
}
async function settle() { await evaluate(`(async()=>{await document.fonts.ready;await ${settled}})()`); }
async function size(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, mobile: width < 1000, deviceScaleFactor: 1 });
  await settle();
}
async function media(reduced) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
}
async function load(url = dev) {
  await navigate(browser, url);
  await settle();
  await send('Emulation.setFocusEmulationEnabled', { enabled: false });
  await send('Page.bringToFront');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
}
async function fill(name = 'Nome di Esempio') {
  await evaluate(`(()=>{for(const[id,value]of[['cover-candidate',${JSON.stringify(name)}],['cover-student-id','000123']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}))}})()`);
  await settle();
}
async function complete(name) {
  await fill(name);
  await evaluate(`document.querySelector('form').requestSubmit()`);
  await evaluate(coverCompleted);
}
async function opened() { await wait(`document.querySelector('.book-scene').dataset.bookState==='OPENED'`); await settle(); }
async function shot(name) {
  if (process.env.COVER_SKIP_SCREENSHOTS === '1') return;
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(`docs/screenshots/${name}`, project), Buffer.from(result.data, 'base64'));
}
async function key(key, code, windowsVirtualKeyCode) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text: key === 'Enter' ? '\r' : undefined });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
}
async function trace() {
  await evaluate(`(()=>{
    const scene=document.querySelector('.book-scene'),page=document.querySelector('.inside-page');
    const rect=n=>{const r=n.getBoundingClientRect();return[r.x,r.y,r.width,r.height]};
    const data=window.__openingTrace={frames:[],announcements:[],start:performance.now(),baseline:rect(scene)};
    const status=document.querySelector('[role=status]');
    const observer=new MutationObserver(()=>data.announcements.push(status.textContent));observer.observe(status,{childList:true,subtree:true});
    window.__openingDone=new Promise((resolve,reject)=>{
      function frame(){
        const cover=document.querySelector('.cover-sheet'),open=document.querySelector('[data-cover-open]');
        const matrix=cover?new DOMMatrix(getComputedStyle(cover).transform):new DOMMatrix();
        const controls=[...document.querySelectorAll('input,button')];
        const outside=controls.filter(e=>{const s=getComputedStyle(e);if(!e.getClientRects().length||s.visibility==='hidden')return false;const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5}).map(e=>e.id||e.className);
        data.frames.push({time:performance.now()-data.start,state:scene.dataset.bookState,phase:scene.dataset.openingPhase,
          viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY],scene:rect(scene),page:rect(page),
          pageHidden:page.hidden,pageAria:page.getAttribute('aria-hidden'),contentOpacity:Number(getComputedStyle(page.querySelector('.narrative-page h1') || page.querySelector('h1')).opacity),
          angle:Math.atan2(-matrix.m13,matrix.m11)*180/Math.PI,openHidden:open?.hidden??true,openDisabled:open?.disabled??true,openOpacity:open?Number(getComputedStyle(open).opacity):0,
          coverHidden:cover?.hidden??true,coverAria:cover?.getAttribute('aria-hidden'),inert:cover?.hasAttribute('inert'),
          locked:controls.every(e=>e.disabled),outside,
          candidate:cover?.querySelector('.cover-signature').textContent,number:cover?.querySelector('[data-cover-part=student-id-digits]').textContent});
        if(scene.dataset.bookState==='OPENED'){observer.disconnect();resolve(data);}
        else if(performance.now()-data.start>14000){observer.disconnect();reject(Error('Apertura non conclusa'));}
        else requestAnimationFrame(frame);
      }requestAnimationFrame(frame);
    });
  })()`);
}
function verify(data, { stable = true, animated = true, noScroll = true } = {}) {
  let shift = 0;
  for (const f of data.frames) {
    assert.ok(f.scroll[0] <= f.viewport[0]);
    if (noScroll) { assert.ok(f.scroll[1] <= f.viewport[1] + 1, `${f.state}/${f.phase}: scroll ${f.scroll}`); assert.equal(f.scroll[2], 0); }
    assert.ok(f.scene[2] <= 480.1);
    f.scene.forEach((v, i) => { shift = Math.max(shift, Math.abs(v - data.baseline[i])); });
    if (['EDITING', 'ANIMATING'].includes(f.state)) { assert.ok(f.openHidden); assert.ok(f.openDisabled); }
    if (f.state === 'OPENING') {
      assert.ok(f.locked); assert.equal(f.coverAria, 'true'); assert.ok(f.inert);
      assert.equal(f.pageAria, 'true');
      assert.equal(f.candidate, data.frames.find(frame => frame.candidate)?.candidate);
      assert.equal(f.number, '000123');
    }
    if (!f.pageHidden && noScroll) {
      assert.ok(f.page[0] >= -.5 && f.page[0] + f.page[2] <= f.viewport[0] + .5);
      assert.ok(f.page[1] >= -.5 && f.page[1] + f.page[3] <= f.viewport[1] + .5);
    }
    // Durante la rotazione è confinata soltanto la copertina che esce dalla scena.
    if (noScroll && f.state !== 'OPENING') assert.deepEqual(f.outside, []);
  }
  if (stable) assert.ok(shift <= 1, `Spostamento scena ${shift}px`);
  if (animated) {
    for (const phase of ['prepare', 'turn', 'content', 'opened']) assert.ok(data.frames.some(f => f.phase === phase), phase);
    assert.ok(data.frames.some(f => f.phase === 'turn' && f.angle < -15 && f.angle > -85));
    assert.ok(data.frames.some(f => f.phase === 'content' && f.contentOpacity > 0 && f.contentOpacity < 1));
    const start = data.frames.find(f => f.phase === 'turn').time;
    const reveal = data.frames.find(f => f.phase === 'content').time;
    const end = data.frames.at(-1).time;
    assert.ok(reveal - start >= 1500 && reveal - start < 1750);
    assert.ok(end - reveal >= 2850 && end - reveal < 3250);
  }
  assert.equal(data.frames.at(-1).state, 'OPENED');
  assert.equal(data.announcements.filter(s => /^introduzione\./i.test(s)).length, 1);
  return { frames: data.frames.length, maxShift: shift, duration: data.frames.at(-1).time };
}
async function finalPage({ checkFocus = true } = {}) {
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-inside]')].map(e=>e.textContent)`), ['INTRODUZIONE', 'Ogni storia ha un inizio.', 'Il presente elaborato è dedicato a una studentessa che, dopo anni di studio, sacrifici e innumerevoli esami, ha finalmente raggiunto il suo traguardo.', 'I']);
  assert.equal(await evaluate(`document.querySelectorAll('.cover-sheet,.book-shadow,.signature-ink,input').length`), 0);
  if (checkFocus) assert.equal(await evaluate(`document.activeElement.matches('.inside-page')`), true);
  assert.equal(await evaluate(`document.querySelector('.inside-page').getAttribute('aria-hidden')`), 'false');
  assert.equal(await evaluate(`document.querySelector('.inside-page').hasAttribute('inert')`), false);
  assert.equal(await evaluate(`document.querySelector('.book-scene').hasAttribute('data-opening')`), false);
}

try {
  await media(false);
  for (const [width, height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]) {
    await size(width, height); await load(); await fill(); await trace();
    await evaluate(`document.querySelector('form').requestSubmit()`);
    await evaluate(coverCompleted);
    const ready = await evaluate(`(()=>{const e=document.querySelector('[data-cover-open]'),edit=document.querySelector('[data-cover-edit]');return{open:e.getBoundingClientRect().toJSON(),edit:edit.getBoundingClientRect().toJSON(),focus:document.activeElement===e}})()`);
    assert.ok(ready.open.width >= 44 && ready.open.height >= 44 && ready.edit.width >= 44 && ready.edit.height >= 44);
    assert.ok(ready.focus);
    if (width === 390) { await evaluate('document.activeElement.blur()'); await shot('opening-mobile-ready.png'); }
    await evaluate(`for(let i=0;i<8;i++)document.querySelector('[data-cover-open]').click()`);
    if (width === 390) {
      await shot('opening-mobile-start.png');
      await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'&&Math.atan2(-new DOMMatrix(getComputedStyle(document.querySelector('.cover-sheet')).transform).m13,new DOMMatrix(getComputedStyle(document.querySelector('.cover-sheet')).transform).m11)*180/Math.PI < -60`);
      await shot('opening-mobile-transition.png');
    }
    const data = await evaluate('window.__openingDone');
    const detail = verify(data); await finalPage();
    assert.ok(data.frames.some(f => f.phase === 'ready-reveal' && f.openOpacity > 0 && f.openOpacity < 1));
    if (width === 390) await shot('opening-mobile-completed.png');
    pass(`Flusso completo, 3D intermedio, azione in dissolvenza e no-scroll ${width}x${height}`, detail);
  }

  await size(390,844); await load(); await complete();
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`document.activeElement.matches('[data-cover-edit]:focus-visible')`), true);
  await key('Enter', 'Enter', 13);
  assert.equal(await evaluate(`document.activeElement.id`), 'cover-candidate');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('input')].map(e=>e.value)`), ['Nome di Esempio', '000123']);
  await complete('Altro Nome di Fantasia');
  await key(' ', 'Space', 32); await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate(`document.activeElement.matches('input,button')`), false);
  // Dopo Tab fuori dal documento simuliamo il ritorno esplicito nell'esperienza.
  await send('Input.dispatchMouseEvent', {type:'mousePressed',x:10,y:10,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent', {type:'mouseReleased',x:10,y:10,button:'left',clickCount:1});
  await opened(); await finalPage({ checkFocus: false });
  assert.equal(await evaluate(`document.activeElement.matches('input,button')`), false);
  const ax = await send('Accessibility.getFullAXTree');
  const names = ax.nodes.filter(n => !n.ignored).map(n => n.name?.value);
  assert.ok(names.includes('Ogni storia ha un inizio.')); assert.ok(!names.includes('Una storia da raccontare'));
  assert.ok(!ax.nodes.some(n => !n.ignored && n.role?.value==='textbox'));
  assert.ok(names.includes('Continua'));
  pass('Tastiera: focus, modifica, Space, controlli esclusi durante apertura e albero accessibile finale');

  for (const name of ['Nome Composto d’Invenzione-Àlfa', 'E'.repeat(100)]) {
    await size(320,568); await load(); await complete(name); await trace();
    await evaluate(`document.querySelector('[data-cover-open]').click()`);
    verify(await evaluate('window.__openingDone')); await finalPage();
    pass(`Apertura con nome lungo/composto (${name.length}) a 320x568`);
  }

  await size(390,844); await load(); await complete(); await trace();
  await evaluate(`document.querySelector('[data-cover-open]').click()`);
  await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  await size(320,568);
  verify(await evaluate('window.__openingDone'), { stable: false }); await finalPage();
  pass('Viewport ridimensionata durante rotazione: pagina e scena si adattano senza overflow');

  await size(390,844); await load(); await complete(); await trace();
  await evaluate(`document.querySelector('[data-cover-open]').click()`);
  await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  const start = await evaluate('performance.now()'); await media(true);
  await opened(); verify(await evaluate('window.__openingDone'), { animated: false }); await finalPage();
  assert.ok(await evaluate('performance.now()') - start < 350);
  pass('Movimento ridotto durante rotazione: conclusione diretta, focus e cleanup');

  await load(); await complete(); await trace();
  const at = await evaluate('performance.now()'); await key('Enter', 'Enter', 13); await opened();
  verify(await evaluate('window.__openingDone'), { animated: false }); await finalPage();
  assert.ok(await evaluate('performance.now()') - at < 350);
  pass('Movimento ridotto iniziale e attivazione Enter: OPENED senza rotazione');
  await media(false);

  await load(); await complete();
  await evaluate(`document.querySelector('.book-scene').style.setProperty('--duration-book-turn','non-valido');document.querySelector('[data-cover-open]').click()`);
  await opened(); await finalPage();
  assert.equal(await evaluate(`document.querySelector('.book-scene').dataset.openingFallback`), 'true');
  pass('Errore di configurazione della timeline: fallback diretto alla pagina interna');

  await load();
  await evaluate(`(async()=>{const{mountCover}=await import('/src/chapters/cover/cover.js');window.__disposeCover=mountCover(document.querySelector('#app'))})()`);
  await complete(); await evaluate(`document.querySelector('[data-cover-open]').click()`);
  await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  await evaluate('window.__disposeCover()');
  await evaluate('new Promise(r=>setTimeout(r,3000))');
  assert.equal(await evaluate(`document.querySelector('.book-scene').dataset.bookState`), 'COMPLETED');
  assert.equal(await evaluate(`document.querySelectorAll('.book-shadow,.inside-page').length`), 0);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.cover-sheet')).transform`), 'none');
  pass('Destroy durante OPENING: timeline fermata, pagina e ombre rimosse, nessun callback tardivo');

  await load(); await complete();
  await evaluate(`(async()=>{const{createBookOpeningAnimation}=await import('/src/animations/book-opening-animation.js');const scene=document.querySelector('.book-scene');const page=document.querySelector('.inside-page');page.hidden=false;window.__calls=0;window.__book=createBookOpeningAnimation({scene,binding:scene.querySelector('.book-binding'),cover:scene.querySelector('.cover-sheet'),actions:scene.querySelector('.cover-actions'),openButton:scene.querySelector('[data-cover-open]'),content:page.querySelector('.inside-page__content')});window.__plays=[window.__book.play(()=>window.__calls++),window.__book.play(()=>window.__calls++)]})()`);
  assert.deepEqual(await evaluate('window.__plays'), [true,false]);
  await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  await evaluate('window.__book.cancel();window.__book.destroy()');
  await evaluate('new Promise(r=>setTimeout(r,3000))');
  assert.deepEqual(await evaluate(`({calls:window.__calls,running:window.__book.isRunning,shadows:document.querySelectorAll('.book-shadow').length,transform:getComputedStyle(document.querySelector('.cover-sheet')).transform})`), {calls:0,running:false,shadows:0,transform:'none'});
  pass('Controller: seconda apertura rifiutata, cancel/destroy idempotenti e callback eliminati');

  await load(); await complete(); await evaluate(`document.querySelector('[data-cover-open]').click()`);
  await wait(`document.querySelector('.book-scene').dataset.openingPhase==='turn'`);
  await load(); await evaluate('new Promise(r=>setTimeout(r,3000))');
  assert.equal(await evaluate(`document.querySelector('.book-scene').dataset.bookState`), 'EDITING');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('input')].map(e=>e.value)`), ['','']);
  pass('Ricaricamento durante apertura: nuova istanza vuota, nessun progresso persistito');

  await size(320,568); await load();
  await evaluate(`document.querySelector('#app').style.cssText='--cover-top:20px;--cover-bottom:25px;--cover-left:12px;--cover-right:12px'`);
  await complete(); await trace(); await evaluate(`document.querySelector('[data-cover-open]').click()`);
  verify(await evaluate('window.__openingDone')); await finalPage();
  pass('Safe area emulate: copertina pronta, apertura e pagina finale a 320x568');

  for (const [width, height, fontSize] of [[320,568,'200%'], [390,300,'100%']]) {
    await size(width,height); await load();
    await evaluate(`document.documentElement.style.fontSize=${JSON.stringify(fontSize)}`);
    await complete(); await trace(); await evaluate(`document.querySelector('[data-cover-open]').click()`);
    verify(await evaluate('window.__openingDone'), { stable: false, noScroll: false }); await finalPage();
    assert.ok(await evaluate(`(()=>{const page=document.querySelector('.inside-page'),r=page.getBoundingClientRect();return [...page.querySelectorAll('[data-inside]')].every(e=>{const b=e.getBoundingClientRect();return b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom})&&!['hidden','clip'].includes(getComputedStyle(page).overflowY)})()`));
    await evaluate(`window.scrollTo(0,document.documentElement.scrollHeight)`);
    assert.ok(await evaluate(`document.querySelector('.inside-page__footer').getBoundingClientRect().bottom<=innerHeight+1`));
    pass(`Eccezione accessibile ${width}x${height}, testo ${fontSize}: pagina integra e scorrimento consentito`);
  }

  await size(390,844); await load(); await complete();
  await evaluate(`CSS.supports=new Proxy(CSS.supports,{apply(target,context,args){return args[0]==='perspective'?false:Reflect.apply(target,context,args)}});document.querySelector('[data-cover-open]').click()`);
  await opened(); await finalPage();
  pass('Capacità 3D non disponibile: pagina interna raggiunta direttamente');

  await size(390,844); await load(production); await complete(); await trace();
  await evaluate(`document.querySelector('[data-cover-open]').click()`);
  verify(await evaluate('window.__openingDone')); await finalPage();
  pass('Build di produzione: intera apertura e pagina interna');
  assert.deepEqual(browser.errors, []);
  assert.deepEqual(browser.failed.filter(r => !r.canceled && /^https?:/.test(r.url)), []);
  assert.deepEqual(browser.requests.filter(r => /^https?:/.test(r.url) && !['127.0.0.1','localhost'].includes(new URL(r.url).hostname)), []);
  pass('Nessun errore JavaScript/console o richiesta HTTP fallita/esterna');
  await writeFile(join(tmpdir(), 'graduation-story-opening-results.json'), JSON.stringify({ results }, null, 2));
  console.log(`SUCCESS ${results.length} controlli apertura completati.`);
} catch (error) { console.error('DIAGNOSTICA',await evaluate(`({state:document.querySelector('.book-scene')?.dataset,focus:document.hasFocus(),visibility:document.visibilityState,last:window.__openingTrace?.frames.slice(-1)})`));throw error; } finally { await browser.close(); }
