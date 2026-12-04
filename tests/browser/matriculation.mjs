import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { connect, settled, coverCompleted, navigate as navigateDocument } from './cdp.mjs';

const dev = process.env.COVER_DEV_URL || 'http://127.0.0.1:5173/';
const production = process.env.COVER_PREVIEW_URL || 'http://127.0.0.1:4173/';
const browser = await connect(process.env.COVER_CDP_URL);
const { send, evaluate } = browser;
await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.removeItem('graduation-story:progress:v1'); localStorage.removeItem('graduation-story:progress:v1:quiz:v1'); } catch {}" });
const checks = [];
const project = new URL('../../', import.meta.url);
function pass(name, detail) { checks.push({ name, detail }); console.log(`PASS ${name}`); }
async function settle() { await evaluate(`(async()=>{await ${settled};await document.fonts.ready;await ${settled};})()`); }
async function waitFor(expression, timeout = 10000) {
  return evaluate(`(async()=>{const deadline=performance.now()+${timeout};while(!(${expression})){if(performance.now()>deadline)throw Error('Timeout: '+${JSON.stringify(expression)});await new Promise(r=>requestAnimationFrame(r));}})()`);
}
async function size(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, mobile: width < 1000, deviceScaleFactor: 1 });
  await settle();
}
async function navigate(url = dev) {
  await navigateDocument(browser, url);
  await settle();
}
async function fill(candidate = 'Nome Composto d’Esempio', studentId = '000123') {
  await evaluate(`(()=>{for(const [id,value] of [['cover-candidate',${JSON.stringify(candidate)}],['cover-student-id',${JSON.stringify(studentId)}]]){const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
  await settle();
}
async function screenshot(name) {
  if(process.env.COVER_SKIP_SCREENSHOTS==='1') return;
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(`docs/screenshots/${name}`, project), Buffer.from(result.data, 'base64'));
}

// Misure di ogni frame: non si modifica il clock GSAP né si accelera la sequenza.
async function beginTrace() {
  await evaluate(`(()=>{
    const sheet=document.querySelector('.cover-sheet'),form=sheet.querySelector('form');
    const number=sheet.querySelector('.cover-student-id'),digits=sheet.querySelector('[data-cover-part="student-id-digits"]');
    const signature=sheet.querySelector('.cover-signature'),cursor=sheet.querySelector('.cover-cursor');
    const inputs=[...sheet.querySelectorAll('input')],status=document.querySelector('[role="status"]');
    const selectors=['.cover-sheet','.cover-university','.cover-heading','.cover-form','.cover-footer','[data-cover-layer="candidate"] .cover-value-slot','[data-cover-layer="student-id"] .cover-value-slot'];
    const rects=()=>selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x,r.y,r.width,r.height]});
    const trace=window.__matriculationTrace={samples:[],states:['EDITING'],announcements:[],baseline:rects(),expected:inputs[1].value,started:performance.now()};
    const observer=new MutationObserver(()=>{const state=sheet.dataset.coverState;if(trace.states.at(-1)!==state)trace.states.push(state)});
    const announcements=new MutationObserver(()=>trace.announcements.push(status.textContent));
    observer.observe(sheet,{attributes:true,attributeFilter:['data-cover-state']});
    announcements.observe(status,{childList:true,characterData:true,subtree:true});
    function sample(){
      const cursorStyle=getComputedStyle(cursor),numberStyle=getComputedStyle(number);
      const visibleText=Number(numberStyle.opacity)>.9?[...digits.children].filter(n=>Number(getComputedStyle(n).opacity)>.9).map(n=>n.textContent).join(''):'';
      const node=digits.children[Math.max(0,visibleText.length-1)],r=node?.getBoundingClientRect(),c=cursor.getBoundingClientRect();
      const cursorVisible=!cursor.hidden&&cursorStyle.visibility!=='hidden'&&Number(cursorStyle.opacity)>.01;
      const visible=[...sheet.querySelectorAll('[data-thesis],.cover-crest,.cover-field__heading,.cover-value-slot,.cover-cursor')].filter(n=>{const s=getComputedStyle(n);return s.visibility!=='hidden'&&Number(s.opacity)>.01});
      trace.samples.push({time:performance.now()-trace.started,phase:sheet.dataset.animationPhase,state:sheet.dataset.coverState,
        viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY],rects:rects(),
        outside:visible.filter(n=>{const r=n.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5}).map(n=>n.className),
        visibleText,inputs:inputs.map(n=>Number(getComputedStyle(n).opacity)),signature:Number(getComputedStyle(signature).opacity),signatureProgress:Number(signature.dataset.signatureProgress||0),cursorVisible,
        cursorError:cursorVisible&&r?Math.abs(c.left-(visibleText.length?r.right:r.left)):0,
        locked:inputs.every(n=>n.disabled)&&sheet.querySelector('.cover-complete').disabled&&sheet.querySelector('.cover-edit').disabled,
        busy:form.getAttribute('aria-busy'),numberHidden:number.getAttribute('aria-hidden')});
    }
    window.__matriculationDone=new Promise((resolve,reject)=>{
      function frame(){sample();const last=trace.samples.at(-1);if(sheet.dataset.coverState==='COMPLETED'&&last.visibleText===trace.expected&&last.signature===1&&!last.cursorVisible){observer.disconnect();announcements.disconnect();resolve(trace);}
        else if(performance.now()-trace.started>12000){observer.disconnect();announcements.disconnect();reject(Error('Sequenza non terminata'));}
        else requestAnimationFrame(frame);}
      sample();requestAnimationFrame(frame);
    });
    form.requestSubmit();
  })()`);
}

function verifyTrace(trace, { stable = true, noScroll = true, animated = true } = {}) {
  assert.deepEqual(trace.states, ['EDITING', 'ANIMATING', 'COMPLETED']);
  let maxShift = 0;
  for (const frame of trace.samples) {
    assert.ok(trace.expected.startsWith(frame.visibleText), 'Cifre nell’ordine corretto, inclusi gli zeri');
    assert.ok(frame.scroll[0] <= frame.viewport[0]);
    if (noScroll) {
      assert.ok(frame.scroll[1] <= frame.viewport[1] + 1, `${frame.phase}: overflow verticale ${frame.scroll}`);
      assert.equal(frame.scroll[2], 0);
      assert.deepEqual(frame.outside, [], `${frame.phase}: contenuto fuori viewport`);
    }
    if (frame.state === 'ANIMATING') {
      assert.ok(frame.locked, 'Controlli bloccati per tutta la sequenza');
      assert.equal(frame.busy, 'true');
      assert.equal(frame.numberHidden, 'true', 'Le cifre intermedie non vengono lette dagli screen reader');
    }
    if (frame.phase === 'typing' && frame.cursorVisible) assert.ok(frame.cursorError <= 1, `Cursore distante ${frame.cursorError}px`);
    frame.rects.forEach((rect,index)=>rect.forEach((value,axis)=>{maxShift=Math.max(maxShift,Math.abs(value-trace.baseline[index][axis]))}));
  }
  if (stable) assert.ok(maxShift <= 1, `Layout shift massimo: ${maxShift}px`);
  const last = trace.samples.at(-1);
  assert.equal(last.visibleText, trace.expected);
  assert.equal(last.signature, 1);
  assert.equal(last.cursorVisible, false);
  if (animated) {
    for (const phase of ['inputs','prepare','typing','cursor','signature']) assert.ok(trace.samples.some(frame=>frame.phase===phase), `Fase non osservata: ${phase}`);
    assert.ok(trace.samples.some(frame=>frame.inputs[0]>0 && frame.inputs[0]<1), 'Dissolvenza degli input osservata');
    assert.ok(trace.samples.some(frame=>frame.phase==='typing'&&frame.visibleText.length>0&&frame.visibleText.length<trace.expected.length), 'Digitazione intermedia osservata');
    assert.ok(trace.samples.some(frame=>frame.phase==='signature'&&frame.signatureProgress>0&&frame.signatureProgress<1), 'Scrittura progressiva della firma osservata');
  }
  assert.equal(trace.announcements.filter(text=>text.startsWith('Copertina completata')).length, 1);
  assert.ok(trace.announcements.length <= 2, 'Nessun annuncio per singola cifra');
  return { frames: trace.samples.length, maxShift, duration: last.time, phases: [...new Set(trace.samples.map(frame=>frame.phase))] };
}

try {
  for (const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]) {
    await size(width,height);
    await navigate();
    await fill();
    await beginTrace();
    if(width===390 && process.env.COVER_SKIP_SCREENSHOTS !== '1') {
      await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='inputs'`);
      await screenshot('matriculation-mobile-inputs.png');
      await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='typing' && Number(document.querySelector('[data-cover-part="student-id-digits"]').dataset.visibleDigits)>0`);
      await screenshot('matriculation-mobile-typing.png');
      await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='signature'`);
      await screenshot('matriculation-mobile-signature.png');
    }
    const trace = await evaluate('window.__matriculationDone');
    const result = verifyTrace(trace);
    if(width===390 && process.env.COVER_SKIP_SCREENSHOTS !== '1') {
      await evaluate('document.activeElement.blur()');
      await screenshot('matriculation-mobile-completed.png');
    }
    pass(`Fasi A–F, digitazione, cursore e layout stabile ${width}x${height}`, result);
  }

  await size(390,844);
  await navigate();
  await evaluate(`document.querySelector('form').requestSubmit()`);
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.coverState`),'EDITING');
  await fill('Nome di Fantasia','00A12');
  await evaluate(`document.querySelector('form').requestSubmit()`);
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.coverState`),'EDITING');
  pass('Nessuna sequenza con campi vuoti o matricola non numerica');

  await fill();
  await beginTrace();
  await evaluate(`for(let i=0;i<8;i++)document.querySelector('form').requestSubmit()`);
  verifyTrace(await evaluate('window.__matriculationDone'));
  await evaluate(coverCompleted);
  assert.ok(await evaluate(`document.activeElement.matches('[data-cover-open]')`));
  await evaluate(`document.querySelector('[data-cover-edit]').click()`);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('input')].map(n=>n.value)`),['Nome Composto d’Esempio','000123']);
  await fill('Altro Nome Composto di Fantasia','0000456');
  await beginTrace();
  verifyTrace(await evaluate('window.__matriculationDone'));
  assert.equal(await evaluate(`document.querySelector('.cover-signature').textContent`),'Altro Nome Composto di Fantasia');
  pass('Invii multipli bloccati, focus finale e secondo ciclo con dati differenti');

  await size(320,568);
  await navigate();
  await fill('Nome Composto d’Esempio','00000000000000000000000000000000000000000000000012');
  await beginTrace();
  const longTrace = await evaluate('window.__matriculationDone');
  const longResult = verifyTrace(longTrace);
  const typing = longTrace.samples.filter(frame=>frame.phase==='typing');
  assert.ok(typing.at(-1).time-typing[0].time<=3200);
  assert.ok(longResult.duration<=8500);
  pass('Matricola da 50 cifre: intervallo adattivo, massimo 3s di digitazione e no-scroll',longResult);

  await size(390,844);
  await navigate();
  await fill();
  await beginTrace();
  await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='typing'`);
  await size(390,720);
  verifyTrace(await evaluate('window.__matriculationDone'),{stable:false});
  pass('Variazione di altezza durante la digitazione: nessun overflow o perdita del cursore');

  await size(390,844);
  await navigate();
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await fill();
  await beginTrace();
  const reduced = await evaluate('window.__matriculationDone');
  verifyTrace(reduced,{animated:false});
  assert.ok(reduced.samples.every(frame=>!['typing','signature'].includes(frame.phase)));
  assert.ok(reduced.samples.at(-1).time<500);
  pass('Movimento ridotto iniziale: dati finali diretti, nessuna digitazione');

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await navigate();
  await fill();
  await beginTrace();
  await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='typing'`);
  const changedAt = await evaluate('performance.now()-window.__matriculationTrace.started');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const changedTrace = await evaluate('window.__matriculationDone');
  verifyTrace(changedTrace,{animated:false});
  assert.ok(changedTrace.samples.at(-1).time-changedAt<300,'Il cambio preferenza interrompe la sequenza');
  pass('Movimento ridotto attivato durante la sequenza: completamento corretto');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});

  await navigate();
  await fill();
  const concurrency = await evaluate(`(async()=>{
    const {createMatriculationAnimation}=await import('/src/animations/matriculation-animation.js');
    const scope=document.querySelector('.cover-sheet');
    window.__callbackCount=0;
    window.__controller=createMatriculationAnimation({scope,inputs:[...scope.querySelectorAll('input')],signature:scope.querySelector('.cover-signature'),number:scope.querySelector('.cover-student-id'),digits:scope.querySelector('[data-cover-part="student-id-digits"]'),cursor:scope.querySelector('.cover-cursor')});
    return [window.__controller.play(()=>window.__callbackCount++),window.__controller.play(()=>window.__callbackCount++)];
  })()`);
  assert.deepEqual(concurrency,[true,false]);
  await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='typing'`);
  await evaluate('window.__controller.destroy()');
  await evaluate('new Promise(resolve=>setTimeout(resolve,5500))');
  assert.deepEqual(await evaluate(`({running:window.__controller.isRunning,calls:window.__callbackCount,phase:document.querySelector('.cover-sheet').dataset.animationPhase})`),{running:false,calls:0,phase:'idle'});
  pass('Una sola timeline nel controller; destroy elimina callback e aggiornamenti tardivi');

  await navigate();
  await evaluate(`(async()=>{const {mountCover}=await import('/src/chapters/cover/cover.js');window.__disposeCover=mountCover(document.querySelector('#app'));})()`);
  await fill();
  await evaluate(`document.querySelector('form').requestSubmit()`);
  await waitFor(`document.querySelector('.cover-sheet').dataset.animationPhase==='typing'`);
  await evaluate('window.__disposeCover()');
  await evaluate('new Promise(resolve=>setTimeout(resolve,5500))');
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.coverState`),'EDITING');
  assert.ok(await evaluate(`[...document.querySelectorAll('input')].every(n=>!n.disabled&&getComputedStyle(n).opacity==='1')`));
  assert.equal(await evaluate(`document.querySelector('[role="status"]').textContent`),'');
  pass('Cleanup della copertina durante ANIMATING: stato ripristinato, nessun completamento residuo');

  await navigate();
  await evaluate(`(async()=>{
    const {mountCover}=await import('/src/chapters/cover/cover.js');window.__disposeCover=mountCover(document.querySelector('#app'));
    window.__originalLoad=document.fonts.load;window.__fontResolvers=[];
    document.fonts.load=()=>new Promise(resolve=>window.__fontResolvers.push(resolve));
  })()`);
  await fill();
  await evaluate(`document.querySelector('form').requestSubmit();window.__disposeCover();document.fonts.load=window.__originalLoad;window.__fontResolvers.forEach(resolve=>resolve([]))`);
  await settle();
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.coverState`),'EDITING');
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.animationPhase`),'idle');
  pass('Cleanup durante attesa font: la promessa tardiva non avvia timeline');

  await size(390,844);
  await navigate(production);
  await fill();
  await beginTrace();
  verifyTrace(await evaluate('window.__matriculationDone'));
  pass('Sequenza completa verificata anche nella build di produzione');

  assert.deepEqual(browser.errors,[]);
  assert.deepEqual(browser.failed.filter(r=>!r.canceled&&r.url&&/^https?:/.test(r.url)),[]);
  pass('Nessun errore JavaScript, di console o di caricamento HTTP');
  await writeFile(join(tmpdir(),'graduation-story-matriculation-results.json'),JSON.stringify({checks},null,2));
  console.log(`SUCCESS ${checks.length} controlli animazione completati.`);
} finally { await browser.close(); }
