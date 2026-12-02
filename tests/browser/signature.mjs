import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {connect,settled,coverCompleted} from './cdp.mjs';
import {compareInk} from './png.mjs';

const b=await connect(process.env.COVER_CDP_URL);
const{send,evaluate}=b;
const dev=process.env.COVER_DEV_URL||'http://127.0.0.1:5173/';
const production=process.env.COVER_PREVIEW_URL||'http://127.0.0.1:4173/';
const results=[];
const project=new URL('../../',import.meta.url);
function pass(name,detail){results.push({name,detail});console.log(`PASS ${name}`);}
async function settle(){await evaluate(`(async()=>{await ${settled};await document.fonts.ready;await ${settled}})()`);}
async function wait(expression){await evaluate(`(async()=>{const end=performance.now()+14000;while(!(${expression})){if(performance.now()>end)throw Error('Timeout firma');await new Promise(r=>requestAnimationFrame(r));}})()`);}
async function size(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});await settle();}
async function load(url=dev){
  const navigation=await send('Page.navigate',{url});
  if(navigation.loaderId)for(let attempt=0;attempt<100;attempt++){
    const tree=await send('Page.getFrameTree');
    if(tree.frameTree.frame.loaderId===navigation.loaderId)break;
    await new Promise(resolve=>setTimeout(resolve,20));
  }
  await wait(`document.readyState==='complete'&&document.querySelector('.cover-signature')`);await settle();
}
async function fill(name='Nome di Esempio'){
  await evaluate(`(()=>{for(const [id,value] of [['cover-candidate',${JSON.stringify(name)}],['cover-student-id','000123']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}))}})()`);await settle();
}
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(new URL(`docs/screenshots/${name}`,project),Buffer.from(r.data,'base64'));}
async function begin(){
  await evaluate(`(()=>{
    const sheet=document.querySelector('.cover-sheet'),signature=document.querySelector('.cover-signature');
    const selectors=['.cover-sheet','.cover-university','.cover-heading','.cover-form','.cover-footer','.cover-signature'];
    const rects=()=>selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x,r.y,r.width,r.height]});
    const trace=window.__signatureTrace={name:signature.textContent,baseline:rects(),frames:[],phases:[],announcements:[],start:performance.now()};
    const status=document.querySelector('[role="status"]');
    const observer=new MutationObserver(()=>trace.announcements.push(status.textContent));observer.observe(status,{childList:true,subtree:true});
    window.__signatureDone=new Promise((resolve,reject)=>{
      function frame(){
        const svg=document.querySelector('svg.signature-ink'),phase=sheet.dataset.animationPhase;
        if(trace.phases[trace.phases.length-1]!==phase)trace.phases.push(phase);
        const inks=svg?[...svg.querySelectorAll('text')].map(t=>{const r=t.getBBox(),m=t.getScreenCTM();return{x:r.x*m.a+m.e,y:r.y*m.d+m.f,width:r.width*m.a,height:r.height*m.d}}):[];
        const paths=svg?[...svg.querySelectorAll('path')]:[];
        const cursor=document.querySelector('.cover-cursor'),cs=getComputedStyle(cursor);
        trace.frames.push({time:performance.now()-trace.start,phase,state:sheet.dataset.coverState,rects:rects(),viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY],
          progress:Number(signature.dataset.signatureProgress||0),mode:signature.dataset.signatureMode,nativeOpacity:Number(getComputedStyle(signature).opacity),lines:Number(signature.dataset.signatureLines||0),texts:svg?.querySelectorAll('text').length||0,
          partiallyDrawn:paths.some(p=>p.style.visibility==='visible'&&Number(p.getAttribute('stroke-dashoffset'))>0),
          cursorVisible:!cursor.hidden&&cs.visibility!=='hidden'&&Number(cs.opacity)>.01,inks,
          locked:[...document.querySelectorAll('input')].every(e=>e.disabled),aria:signature.getAttribute('aria-hidden')});
        const last=trace.frames[trace.frames.length-1];
        if(last.state==='COMPLETED'&&last.nativeOpacity===1){observer.disconnect();resolve(trace);}
        else if(performance.now()-trace.start>14000){observer.disconnect();reject(Error('Firma non conclusa'));}
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    document.querySelector('form').requestSubmit();
  })()`);
}
function verify(trace,{stable=true,noScroll=true,animated=true}={}){
  let shift=0;
  for(const f of trace.frames){
    assert.ok(f.scroll[0]<=f.viewport[0]);
    if(noScroll){assert.ok(f.scroll[1]<=f.viewport[1]+1,`${f.phase}: scrolling`);assert.equal(f.scroll[2],0);}
    f.rects.forEach((r,i)=>r.forEach((v,j)=>{shift=Math.max(shift,Math.abs(v-trace.baseline[i][j]))}));
    if(f.state==='ANIMATING'){assert.ok(f.locked);assert.equal(f.aria,'true');}
    if(f.phase==='signature-pause'){assert.equal(f.progress,0);assert.equal(f.nativeOpacity,0);assert.equal(f.cursorVisible,false);}
    if(f.phase==='signature'){assert.equal(f.cursorVisible,false);assert.equal(f.nativeOpacity,0);if(f.mode==='svg')assert.equal(f.texts,f.lines);}
    if(noScroll)for(const r of f.inks)assert.ok(r.x>=-.5&&r.x+r.width<=f.viewport[0]+.5&&r.y>=-.5&&r.y+r.height<=f.viewport[1]+.5,'Inchiostro fuori viewport');
  }
  if(stable)assert.ok(shift<=1,`Spostamento ${shift}px`);
  if(animated){
    for(const phase of ['cursor','signature-pause','signature','signature-settle','completed'])assert.ok(trace.phases.includes(phase),phase);
    assert.ok(trace.phases.indexOf('cursor')<trace.phases.indexOf('signature-pause'));
    assert.ok(trace.frames.some(f=>f.phase==='signature'&&f.progress>0&&f.progress<1&&f.partiallyDrawn),'Nessun tratto parziale SVG osservato');
    const start=trace.frames.find(f=>f.phase==='signature').time;
    const end=trace.frames.find(f=>f.phase==='signature-settle').time;
    assert.ok(end-start>=2400&&end-start<=4200,`Durata scrittura ${end-start}`);
  }
  assert.equal(trace.frames[trace.frames.length-1].state,'COMPLETED');
  assert.equal(trace.announcements.filter(s=>s.startsWith('Copertina completata')).length,1);
  return{frames:trace.frames.length,maxShift:shift,duration:trace.frames[trace.frames.length-1].time,mode:trace.frames.find(f=>f.mode)?.mode,lines:Math.max(...trace.frames.map(f=>f.lines))};
}
async function finalText(name){assert.equal(await evaluate(`document.querySelector('.cover-signature').textContent`),name);assert.equal(await evaluate(`document.querySelectorAll('.signature-ink,mask[id^="signature-mask-"]').length`),0);}

try{
  for(const[width,height]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
    await size(width,height);await load();await fill();await begin();
    if(width===390){
      await wait(`document.querySelector('.cover-sheet').dataset.animationPhase==='signature-pause'`);await shot('signature-mobile-before.png');
      await wait(`Number(document.querySelector('.cover-signature').dataset.signatureProgress)>.4&&document.querySelector('.cover-sheet').dataset.animationPhase==='signature'`);await shot('signature-mobile-partial.png');
      await wait(`document.querySelector('.cover-sheet').dataset.animationPhase==='signature-settle'`);await shot('signature-mobile-written.png');
    }
    const trace=await evaluate('window.__signatureDone');const detail=verify(trace);await finalText('Nome di Esempio');
    if(width===390){await evaluate('document.activeElement.blur()');await shot('signature-mobile-completed.png');}
    pass(`Firma SVG, fasi intermedie e no-scroll ${width}x${height}`,detail);
  }
  for(const name of ['Ésempio d’Invenzione-Àlfa',"Nome D'Esempio di Fantasia",'Nome di Esempio Ωμέγα','NomeComposto di Fantasia '.repeat(4).slice(0,100).trim(),'E'.repeat(100)]){
    await size(320,568);await load();await fill(name);await begin();const trace=await evaluate('window.__signatureDone');const d=verify(trace);await finalText(name);pass(`Nome dinamico ${name.slice(0,28)} (${name.length})`,d);
  }

  // Confronto pixel reale: maschera completamente tracciata vs testo SVG non mascherato.
  for(const name of ['Ésempio d’Invenzione-Àlfa','E'.repeat(100)]){
    await size(390,844);await load();await fill(name);
    const info=await evaluate(`(async()=>{const{createSignatureGraphic}=await import('/src/animations/signature-layout.js');const el=document.querySelector('.cover-signature');window.__graphic=createSignatureGraphic(el);const g=window.__graphic;g.node.style.visibility='visible';g.paths.forEach(p=>{p.node.style.visibility='visible';p.node.setAttribute('stroke-dashoffset','0')});const parent=g.node.getBoundingClientRect();const bs=g.lineBounds;const x=Math.min(...bs.map(r=>r.x)),y=Math.min(...bs.map(r=>r.y)),right=Math.max(...bs.map(r=>r.x+r.width)),bottom=Math.max(...bs.map(r=>r.y+r.height));return{x:Math.floor(parent.left+x)-2,y:Math.floor(parent.top+y)-2,width:Math.ceil(right-x)+5,height:Math.ceil(bottom-y)+5,scale:1}})()`);
    const masked=await send('Page.captureScreenshot',{format:'png',clip:info,captureBeyondViewport:false});
    await evaluate(`document.querySelectorAll('.signature-ink text').forEach(t=>t.removeAttribute('mask'))`);
    await settle();
    const full=await send('Page.captureScreenshot',{format:'png',clip:info,captureBeyondViewport:false});
    const pixels=compareInk(Buffer.from(masked.data,'base64'),Buffer.from(full.data,'base64'));
    assert.ok(pixels.reference>20);assert.ok(pixels.coverage>.995,`Copertura inchiostro ${pixels.coverage}`);
    await evaluate('window.__graphic.node.remove()');pass(`Copertura pixel di accenti e glifi ${name.length} caratteri`,pixels);
  }

  await size(390,844);await load();await fill();await begin();
  await wait(`Number(document.querySelector('.cover-signature').dataset.signatureProgress)>.25`);await size(320,568);
  verify(await evaluate('window.__signatureDone'),{stable:false});await finalText('Nome di Esempio');pass('Ridimensionamento durante la firma: maschere rigenerate senza restart o overflow');

  await load();await fill('Ésempio d’Invenzione-Àlfa');
  await evaluate(`(async()=>{const{createSignatureAnimation}=await import('/src/animations/signature-animation.js');const url=performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.includes('/deps/gsap.js'));const{gsap}=await import(url);const el=document.querySelector('.cover-signature');window.__fallback=createSignatureAnimation({element:el,scope:document.querySelector('.cover-sheet'),forceFallback:true});window.__fallback.prepare();window.__fallbackTimeline=gsap.timeline({onComplete:()=>window.__fallback.finish()});window.__fallback.appendTo(window.__fallbackTimeline,()=>{});})()`);
  await wait(`Number(document.querySelector('.cover-signature').dataset.signatureProgress)>.3`);
  assert.equal(await evaluate(`document.querySelector('.cover-signature').dataset.signatureMode`),'clip');
  await wait(`document.querySelector('.signature-ink')===null`);
  await evaluate(`window.__fallbackTimeline.kill();window.__fallback.destroy()`);pass('Fallback HTML con clip progressiva, senza dissolvenza o caratteri separati');

  await size(390,844);await load();await fill();await begin();await wait(`Number(document.querySelector('.cover-signature').dataset.signatureProgress)>.2`);
  const at=await evaluate('performance.now()-window.__signatureTrace.start');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await evaluate('window.__signatureDone');verify(reduced,{animated:false});assert.ok(reduced.frames[reduced.frames.length-1].time-at<300);await finalText('Nome di Esempio');pass('Movimento ridotto durante la firma: completamento diretto e rimozione maschere');
  await load();await fill();await begin();const instant=await evaluate('window.__signatureDone');verify(instant,{animated:false});assert.ok(instant.frames[instant.frames.length-1].time<500);pass('Movimento ridotto iniziale: nessuna scrittura o overlay');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});

  await load();await fill();await begin();await evaluate('window.__signatureDone');await evaluate(`document.querySelector('[data-cover-edit]').click()`);
  await fill('Altro Nome di Fantasia');await begin();verify(await evaluate('window.__signatureDone'));await finalText('Altro Nome di Fantasia');pass('Ripetizione con dati differenti e nuova firma, senza maschere residue');

  await load();await evaluate(`(async()=>{const{mountCover}=await import('/src/chapters/cover/cover.js');window.__dispose=mountCover(document.querySelector('#app'))})()`);await fill();
  await evaluate(`document.querySelector('form').requestSubmit()`);await wait(`Number(document.querySelector('.cover-signature').dataset.signatureProgress)>.2`);await evaluate('window.__dispose()');
  assert.equal(await evaluate(`document.querySelectorAll('.signature-ink,mask[id^="signature-mask-"]').length`),0);
  await evaluate('new Promise(r=>setTimeout(r,5000))');assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.coverState`),'EDITING');pass('Cleanup durante scrittura: nessun overlay, callback o completamento tardivo');

  await load();await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:-1,uploadThroughput:-1});
  await evaluate(`(()=>{for(const face of document.fonts)if(face.family.replaceAll('"','')==='Great Vibes')document.fonts.delete(face);const face=new FontFace('Great Vibes','url(/assets/fonts/great-vibes/great-vibes-latin.woff2?signature-slow-font='+Date.now()+')');document.fonts.add(face);for(const[id,value]of[['cover-candidate','Nome di Esempio'],['cover-student-id','000123']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('form').requestSubmit()})()`);
  assert.equal(await evaluate(`document.querySelector('.cover-sheet').dataset.animationPhase`),'waiting');assert.equal(await evaluate(`document.querySelectorAll('.signature-ink').length`),0);
  await evaluate(coverCompleted);await settle();await finalText('Nome di Esempio');
  await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await send('Network.setCacheDisabled',{cacheDisabled:false});pass('Font locale realmente ritardato: preparazione SVG soltanto dopo il caricamento');

  await load(production);await fill();await begin();verify(await evaluate('window.__signatureDone'));await finalText('Nome di Esempio');pass('Firma verificata nella build di produzione');
  assert.deepEqual(b.errors,[]);assert.deepEqual(b.failed.filter(r=>!r.canceled&&r.url&&/^https?:/.test(r.url)),[]);pass('Nessun errore JavaScript, console o risorsa HTTP fallita');
  await writeFile(join(tmpdir(),'graduation-story-signature-results.json'),JSON.stringify({results},null,2));
  console.log(`SUCCESS ${results.length} controlli firma completati.`);
}finally{await b.close()}
