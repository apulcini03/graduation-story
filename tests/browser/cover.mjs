import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { connect, settled, coverCompleted, navigate as navigateDocument } from './cdp.mjs';

const dev = process.env.COVER_DEV_URL || 'http://127.0.0.1:5173/';
const production = process.env.COVER_PREVIEW_URL || 'http://127.0.0.1:4173/';
const browser = await connect(process.env.COVER_CDP_URL);
const { send, evaluate } = browser;
await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.removeItem('graduation-story:progress:v1'); localStorage.removeItem('graduation-story:progress:v1:quiz:v1'); } catch {}" });
const checks = [];
const sample = { candidate: 'Nome di Esempio', studentId: '000123' };
const project = new URL('../../', import.meta.url);
await mkdir(new URL('docs/screenshots/', project), { recursive: true });
function pass(name, detail) { checks.push({ name, detail }); console.log(`PASS ${name}`); }
async function settle() { await evaluate(`(async()=>{await ${settled};await document.fonts.ready;await ${settled};})()`); }
async function size(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, mobile: width < 1000, deviceScaleFactor: 1 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: width < 1000, maxTouchPoints: 1 });
  await evaluate(`(async()=>{const end=performance.now()+4000;while(document.querySelector('.cover-sheet')&&(innerWidth!==${width}||innerHeight!==${height})){if(performance.now()>end)throw Error('Viewport non assestata: '+innerWidth+'x'+innerHeight);await new Promise(r=>requestAnimationFrame(r));}})()`);
  await settle();
}
async function navigate(url = dev, selector = '.cover-sheet') {
  await navigateDocument(browser, url, selector);
  await settle();
}
async function key(key, code, windowsVirtualKeyCode) {
  const text = key === 'Enter' ? '\r' : undefined;
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
  await settle();
  if (key === 'Enter') { await evaluate(coverCompleted); await settle(); }
}
async function fill(selector, value) {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus();document.querySelector(${JSON.stringify(selector)}).select()`);
  await send('Input.insertText', { text: value });
  await settle();
}
async function click(selector) {
  const point = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  await settle();
}
async function screenshot(name) {
  if (process.env.COVER_SKIP_SCREENSHOTS === '1') return;
  const active = await evaluate(`(()=>{const e=document.activeElement;return e.matches('input')?'#'+e.id:e.matches('[data-cover-edit]')?'[data-cover-edit]':e.matches('.cover-complete')?'.cover-complete':null})()`);
  if(active) await evaluate('document.activeElement.blur()');
  await evaluate('window.scrollTo(0,0)');
  await settle();
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(`docs/screenshots/${name}`, project), Buffer.from(shot.data, 'base64'));
  if(active) await evaluate(`document.querySelector(${JSON.stringify(active)}).focus()`);
}
async function layout(name, noScroll = true) {
  const result = await evaluate(`(()=>{
    const root=document.documentElement,sheet=document.querySelector('.cover-sheet');
    const visible=[...sheet.querySelectorAll('[data-thesis],.cover-crest,.cover-label,.cover-error,input,button,.cover-signature,.cover-student-id')].filter(e=>e.getClientRects().length);
    const rect=sheet.getBoundingClientRect();
    return{viewport:[innerWidth,innerHeight],scroll:[root.scrollWidth,root.scrollHeight],sheet:rect.toJSON(),
      outside:visible.filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5}).map(e=>e.id||e.className),
      horizontalOutside:visible.filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5}).map(e=>e.id||e.className),
      badControls:[...sheet.querySelectorAll('input,button')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().width<44||e.getBoundingClientRect().height<44)).map(e=>e.id||e.className),
      smallInputs:[...sheet.querySelectorAll('input')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.id),
      clipping:[sheet,document.querySelector('#app'),document.body,root].filter(e=>['hidden','clip'].includes(getComputedStyle(e).overflowY)).map(e=>e.tagName),
      candidate:[...sheet.querySelectorAll('[data-cover-part]')].filter(e=>e.getClientRects().length).map(e=>e.textContent||e.value),
      form:sheet.querySelector('form').getBoundingClientRect().toJSON()};
  })()`);
  assert.ok(result.scroll[0] <= result.viewport[0], `${name}: overflow orizzontale`);
  assert.deepEqual(result.horizontalOutside, [], `${name}: contenuto fuori viewport in orizzontale`);
  assert.ok(result.sheet.width <= 480.1);
  assert.deepEqual(result.badControls, [], `${name}: touch target`);
  assert.deepEqual(result.smallInputs, [], `${name}: input sotto 16px`);
  assert.deepEqual(result.clipping, [], `${name}: contenuti nascosti artificialmente`);
  if (noScroll) {
    assert.ok(result.scroll[1] <= result.viewport[1] + 1, `${name}: scrollHeight=${result.scroll[1]}, viewport=${result.viewport[1]}`);
    assert.deepEqual(result.outside, [], `${name}: contenuto fuori viewport`);
    assert.ok(result.sheet.top >= 0 && result.sheet.bottom <= result.viewport[1] + .5, `${name}: cornice fuori viewport`);
    await evaluate('window.scrollTo(0,10000)');
    assert.equal(await evaluate('window.scrollY'), 0, `${name}: pagina scorrevole`);
  }
  return result;
}
async function assertState(state) {
  assert.equal(await evaluate(`document.querySelector('[data-cover-state]').dataset.coverState`), state);
  if (state === 'COMPLETED') {
    assert.equal(await evaluate(`document.querySelectorAll('.cover-input:not([hidden])').length`), 0);
    assert.equal(await evaluate(`document.querySelector('[data-cover-part="candidate-signature"]').textContent`), sample.candidate);
    assert.equal(await evaluate(`document.querySelector('[data-cover-part="student-id-value"]').textContent`), sample.studentId);
  }
}

try {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  for (const [width, height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]) {
    await size(width, height);
    await navigate();
    await assertState('EDITING');
    assert.equal(await evaluate(`document.querySelector('.cover-complete').disabled`), true);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.cover-input')].map(e=>e.value)`), ['', '']);
    await layout(`${width}x${height} EDITING`);
    pass(`EDITING senza scroll ${width}x${height}`);

    await evaluate(`document.querySelector('#cover-candidate').focus();document.querySelector('#cover-student-id').focus();document.querySelector('#cover-student-id').blur()`);
    await settle();
    assert.equal(await evaluate(`document.querySelectorAll('.cover-error:not([hidden])').length`), 2);
    await layout(`${width}x${height} errori`);
    pass(`Errori accessibili senza scroll ${width}x${height}`);

    await fill('#cover-candidate', `  ${sample.candidate}  `);
    await fill('#cover-student-id', sample.studentId);
    assert.equal(await evaluate(`document.querySelector('.cover-complete').disabled`), false);
    const editing = await layout(`${width}x${height} compilata`);
    if (width === 390) await screenshot('cover-mobile-editing.png');
    if (width === 320) await screenshot('cover-mobile-small.png');
    if (width === 1440) await screenshot('cover-desktop.png');
    await key('Enter', 'Enter', 13);
    await assertState('COMPLETED');
    const completed = await layout(`${width}x${height} COMPLETED`);
    assert.ok(Math.abs(editing.form.y - completed.form.y) <= 1, 'Form stabile fra gli stati');
    assert.ok(Math.abs(editing.form.height - completed.form.height) <= 1, 'Altezza stabile fra gli stati');
    if (width === 390) await screenshot('cover-mobile-completed.png');
    pass(`COMPLETED senza scroll e senza salto del layout ${width}x${height}`);
    await click('[data-cover-edit]');
    await assertState('EDITING');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.cover-input')].map(e=>e.value)`), Object.values(sample));
    assert.equal(await evaluate('document.activeElement.id'), 'cover-candidate');
    assert.ok(await evaluate(`[...document.querySelectorAll('.cover-input')].every(n=>getComputedStyle(n).opacity==='1'&&getComputedStyle(n).visibility==='visible')`));
    pass(`Modifica con valori conservati ${width}x${height}`);
  }

  await size(390,844);
  await navigate();
  await key('Tab','Tab',9);
  assert.equal(await evaluate('document.activeElement.id'),'cover-candidate');
  await fill('#cover-candidate','Ésempio d’Invenzione-Àlfa');
  await key('Tab','Tab',9);
  assert.equal(await evaluate('document.activeElement.id'),'cover-student-id');
  await fill('#cover-student-id','00A12');
  await key('Tab','Tab',9);
  assert.equal(await evaluate(`document.querySelector('.cover-complete').disabled`),true);
  await fill('#cover-student-id','0000012');
  await key('Tab','Tab',9);
  assert.ok(await evaluate(`document.activeElement.matches('.cover-complete:focus-visible') && parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3`));
  await key('Enter','Enter',13);
  assert.equal(await evaluate(`document.querySelector('[data-cover-part="candidate-signature"]').textContent`),'Ésempio d’Invenzione-Àlfa');
  assert.ok(await evaluate(`document.activeElement.matches('[data-cover-open]:focus-visible')`));
  await key('Tab','Tab',9);
  assert.ok(await evaluate(`document.activeElement.matches('[data-cover-edit]:focus-visible')`));
  await key('Enter','Enter',13);
  assert.equal(await evaluate('document.activeElement.id'),'cover-candidate');
  pass('Tastiera, Enter, focus, nome accentato e matricola errata/corretta');

  const ax = await send('Accessibility.getFullAXTree');
  const textboxes = ax.nodes.filter(node => node.role?.value === 'textbox' && !node.ignored);
  assert.deepEqual(textboxes.map(node=>node.name.value.toLocaleLowerCase('it-IT')).sort(), ['candidata','matricola']);
  assert.ok(await evaluate(`[...document.querySelectorAll('.cover-input')].every(e=>e.required&&e.labels.length&&e.getAttribute('aria-describedby'))`));
  assert.equal(await evaluate(`document.querySelector('#cover-student-id').type`),'text');
  assert.equal(await evaluate(`document.querySelector('#cover-student-id').inputMode`),'numeric');
  pass('Semantica e nomi accessibili dei campi');

  for (const [width,height] of [[320,568],[390,844]]) {
    await size(width,height);
    for (const candidate of ['NomeComposto di Esempio con Parole Interamente di Fantasia '.repeat(2).slice(0,100).trim(), 'E'.repeat(100)]) {
      await navigate();
      await fill('#cover-candidate',candidate);
      await fill('#cover-student-id','000001234567890123456789');
      await key('Enter','Enter',13);
      await layout(`Nome lungo ${width}x${height}`);
      assert.equal(await evaluate(`document.querySelector('[data-cover-part="candidate-signature"]').textContent`),candidate);
    }
    pass(`Nomi lunghi fino a 100 caratteri senza tagli ${width}x${height}`);
  }

  await size(390,844);
  await navigate();
  await evaluate(`window.__coverXss=false`);
  const injection = '<img src=x onerror=window.__coverXss=true> Esempio';
  await fill('#cover-candidate',injection);
  await fill('#cover-student-id','000123');
  await key('Enter','Enter',13);
  assert.equal(await evaluate(`document.querySelector('[data-cover-part="candidate-signature"]').textContent`),injection);
  assert.equal(await evaluate(`document.querySelector('[data-cover-part="candidate-signature"]').children.length`),0);
  assert.equal(await evaluate('window.__coverXss'),false);
  pass('Testo utente inserito letteralmente, senza interpretazione HTML');
  assert.deepEqual(await evaluate('({local:localStorage.length,session:sessionStorage.length,cookies:document.cookie})'),{local:0,session:0,cookies:''});
  assert.ok(!browser.requests.some(request=>request.method==='POST'||request.url.includes('000123')));
  await navigate();
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('.cover-input')].map(e=>e.value)`),['','']);
  pass('Nessuna persistenza o trasmissione; reload riparte vuoto');

  for (const [width,height,insets] of [[320,568,{top:20,bottom:20,left:0,right:0}],[390,844,{top:59,bottom:34,left:0,right:0}]]) {
    await size(width,height);
    await send('Emulation.setSafeAreaInsetsOverride',{insets});
    await navigate();
    await layout(`Safe area ${width} EDITING`);
    await fill('#cover-candidate',sample.candidate);
    await fill('#cover-student-id',sample.studentId);
    await key('Enter','Enter',13);
    await layout(`Safe area ${width} COMPLETED`);
    const rect=await evaluate(`document.querySelector('.cover-sheet').getBoundingClientRect().toJSON()`);
    assert.ok(rect.top>=insets.top && rect.bottom<=height-insets.bottom+.5);
    if(width===320) {
      await click('[data-cover-edit]');
      await fill('#cover-candidate','E'.repeat(100));
      await key('Enter','Enter',13);
      await layout('Safe area e nome di 100 caratteri');
    }
    pass(`Safe area, entrambi gli stati ${width}x${height}`);
  }
  await send('Emulation.setSafeAreaInsetsOverride',{insets:{}});

  await size(390,844);
  await navigate();
  await fill('#cover-candidate',sample.candidate);
  await fill('#cover-student-id',sample.studentId);
  await size(390,300);
  await layout('Viewport ridotta: controlli accessibili',false);
  assert.ok(await evaluate('document.documentElement.scrollHeight>innerHeight'),JSON.stringify(await evaluate('({height:innerHeight,scroll:document.documentElement.scrollHeight})')));
  for(const selector of ['#cover-candidate','#cover-student-id','.cover-complete']) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);
    const rect=await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
    assert.ok(rect.top>=0 && rect.bottom<=300);
  }
  await key('Enter','Enter',13);
  await size(390,844);
  await layout('Ripristino altezza ordinaria');
  pass('Altezza variabile: scroll consentito solo quando lo spazio diventa insufficiente');

  await navigate();
  await evaluate(`document.documentElement.style.fontSize='200%'`);
  await layout('Testo ingrandito EDITING',false);
  assert.ok(await evaluate('document.documentElement.scrollHeight>innerHeight'),JSON.stringify(await evaluate('({height:innerHeight,scroll:document.documentElement.scrollHeight})')));
  await fill('#cover-candidate',sample.candidate);
  await fill('#cover-student-id',sample.studentId);
  await key('Enter','Enter',13);
  await layout('Testo ingrandito COMPLETED',false);
  await evaluate(`document.documentElement.style.fontSize=''`);
  pass('Testo al 200%: nessun taglio e scrolling di accessibilità');

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await navigate();
  await fill('#cover-candidate',sample.candidate);
  await fill('#cover-student-id',sample.studentId);
  await key('Enter','Enter',13);
  await layout('Movimento ridotto');
  assert.equal(await evaluate('document.getAnimations().length'),0);
  assert.ok(await evaluate(`parseFloat(getComputedStyle(document.querySelector('.cover-edit')).transitionDuration)<=0.00001`));
  pass('Movimento ridotto e assenza di animazioni avanzate');

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await navigate(new URL('?design=1',dev).href,'.ds-preview');
  assert.equal(await evaluate(`document.querySelectorAll('[data-palette] li').length`),10);
  await click('[data-demo-button]');
  assert.match(await evaluate(`document.querySelector('[data-button-status]').textContent`),/Azioni di esempio: 1/);
  await click('#design-demo-form [type="submit"]');
  assert.equal(await evaluate(`document.querySelectorAll('.input[aria-invalid="true"]').length`),3);
  await click('[data-motion="reveal-up"]');
  await evaluate(`new Promise(r=>setTimeout(r,1300))`);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-motion-target]')).opacity`),'1');
  assert.ok(await evaluate('document.documentElement.scrollHeight>innerHeight'),JSON.stringify(await evaluate('({height:innerHeight,scroll:document.documentElement.scrollHeight})')));
  pass('Regressione Design System Preview: palette, pulsanti, input, GSAP e scroll');

  for(const suffix of ['', '?design=1']) {
    await navigate(new URL(suffix,production).href);
    await fill('#cover-candidate',sample.candidate);
    await fill('#cover-student-id',sample.studentId);
    await key('Enter','Enter',13);
    await assertState('COMPLETED');
    await layout('Copertina di produzione');
    assert.equal(await evaluate(`document.querySelector('.ds-preview')`),null);
  }
  pass('Build di produzione interattiva; design=1 non espone la preview');

  assert.deepEqual(browser.errors,[],'Errori JavaScript o console');
  const appFailures=browser.failed.filter(request=>!request.canceled&&request.url&&/^https?:/.test(request.url));
  assert.deepEqual(appFailures,[],'Risorse HTTP fallite');
  assert.ok(!browser.requests.some(request=>/^https?:/.test(request.url)&&new URL(request.url).hostname!=='127.0.0.1'&&new URL(request.url).hostname!=='localhost'));
  pass('Zero errori JavaScript/console o risorse HTTP fallite/esterne');
  await writeFile(join(tmpdir(),'graduation-story-cover-results.json'),JSON.stringify({checks,errors:browser.errors,failed:browser.failed},null,2));
  console.log(`SUCCESS ${checks.length} controlli browser completati.`);
} finally { await browser.close(); }
