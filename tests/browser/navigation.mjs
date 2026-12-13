import assert from 'node:assert/strict';
import {writeFile,readdir,readFile} from 'node:fs/promises';
import {connect,navigate,settled,coverCompleted} from './cdp.mjs';
const b=await connect(),{send,evaluate}=b;let checks=0;
const dev='http://127.0.0.1:5173/';
const pass=s=>{checks++;console.log('PASS '+s)};
async function wait(c){await evaluate(`(async()=>{let end=performance.now()+12000;while(!(${c})){if(performance.now()>end)throw Error('timeout');await new Promise(r=>requestAnimationFrame(r))}})()`)}
async function load(url=dev+'?navigation=1'){await navigate(b,url,url.includes('navigation')?'main':'.cover-sheet');await evaluate(`(async()=>{await document.fonts.ready;await ${settled}})()`);if(url.includes('navigation'))await wait(`document.querySelector('[data-scene-id],.resume-page')`)}
async function clear(){await evaluate(`localStorage.removeItem('graduation-story:navigation-preview:v1');localStorage.removeItem('graduation-story:progress:v1')`)}
async function click(id){await evaluate(`document.querySelector('[data-navigation="${id}"]').click()`);await wait(`!document.querySelector('.scene-host')?.hasAttribute('aria-busy')`);await evaluate(settled)}
async function assertScene(id){assert.equal(await evaluate(`document.querySelector('[data-scene-id]')?.dataset.sceneId`),id)}
try{
 await load();await clear();
 for(const[w,h]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<1000,deviceScaleFactor:1});await load();
  await assertScene('demo-intro-01');
  await evaluate(`(()=>{window.framesTrace=[];window.traceActive=true;const frame=()=>{if(!window.traceActive)return;const e=document.querySelector('.scene-host'),r=e.getBoundingClientRect();framesTrace.push({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,x:r.x,y:e.offsetTop,width:r.width,height:r.height,opacity:Number(getComputedStyle(e).opacity)});requestAnimationFrame(frame)};frame()})()`);
  await click('next');await assertScene('demo-intro-02');assert.equal(await evaluate(`document.activeElement.matches('.inside-page')`),true);
  await click('previous');await assertScene('demo-intro-01');await click('next');await click('next');await assertScene('demo-interactive');
  assert.equal(await evaluate(`document.querySelector('[data-navigation="next"]')`),null);
  await click('complete');await click('next');await assertScene('demo-chapter-02');
  const trace=await evaluate('window.traceActive=false;window.framesTrace');
  for(const f of trace){assert.ok(f.w<=w&&f.h<=h+1);assert.ok(f.width<=480.1);assert.ok(Math.abs(f.y-trace[0].y)<1&&Math.abs(f.height-trace[0].height)<1)}
  assert.ok(trace.some(f=>f.opacity>0&&f.opacity<1));
  if(w===390&&process.env.COVER_SKIP_SCREENSHOTS!=='1'){const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(new URL('../../docs/screenshots/navigation-mobile.png',import.meta.url),Buffer.from(shot.data,'base64'))}
  await click('reset');await assertScene('demo-intro-01');await clear();pass(`Quattro scene, gate, transizioni, focus e no-scroll ${w}x${h}`);
 }

 await evaluate(`(()=>{const e=document.querySelector('[data-navigation="next"]');for(let i=0;i<8;i++)e.click()})()`);await wait(`!document.querySelector('.scene-host').hasAttribute('aria-busy')`);await assertScene('demo-intro-02');pass('Invii concorrenti non saltano scene');
 await clear();await load();
 await evaluate(`(async()=>{const{mountNavigationPreview}=await import('/src/components/navigation-preview.js');window.__disposeNavigation=mountNavigationPreview(document.querySelector('#app'));await new Promise(r=>requestAnimationFrame(r));document.querySelector('[data-navigation="next"]').click()})()`);
 await wait(`document.querySelector('.scene-host').hasAttribute('aria-busy')`);await evaluate('window.__disposeNavigation()');await evaluate('new Promise(r=>setTimeout(r,1200))');
 assert.equal(await evaluate(`document.querySelectorAll('[data-scene-id]').length`),0);assert.equal(await evaluate(`localStorage.getItem('graduation-story:navigation-preview:v1')`),null);pass('Destroy durante transizione senza commit o callback tardivi');
 await load();
 await click('next');await load();assert.ok(await evaluate(`document.body.textContent.includes('Riprendi da dove eri rimasta')`));
 await evaluate(`document.querySelectorAll('.resume-page button')[0].click()`);await assertScene('demo-intro-02');
 await load();await evaluate(`document.querySelectorAll('.resume-page button')[1].click()`);await assertScene('demo-intro-01');pass('Ripristino e reset selettivo dalla schermata di ripresa');
 await evaluate(`localStorage.setItem('graduation-story:navigation-preview:v1','{bad')`);await load();await assertScene('demo-intro-01');pass('Dati corrotti ignorati');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await click('next');await assertScene('demo-intro-02');pass('Movimento ridotto');
 await clear();await load(dev);await evaluate(`(()=>{for(const[id,v]of[['cover-candidate','Nome di Esempio'],['cover-student-id','000123']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('form').requestSubmit()})()`);await evaluate(coverCompleted);
 await evaluate(`document.querySelector('[data-cover-open]').click()`);await wait(`document.querySelector('[data-scene-id]')?.dataset.sceneId==='introduction-01'`);
 assert.equal(await evaluate(`document.querySelectorAll('[data-navigation="next"]').length`),1);
 const saved=await evaluate(`localStorage.getItem('graduation-story:progress:v1')`);assert.ok(!saved.includes('Nome')&&!saved.includes('000123'));pass('Apertura adottata dal motore, nessun dato personale salvato');
 await navigate(b,dev,'main');await wait(`document.querySelector('.resume-page')`);await evaluate(`document.querySelector('.resume-page button').click()`);await assertScene('introduction-01');pass('Ripresa principale senza ripetere la copertina');
 const denied=await send('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})`});
 await load();await click('next');await assertScene('demo-intro-02');await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:denied.identifier});pass('Storage indisponibile: percorso in memoria');
 await navigate(b,'http://127.0.0.1:4173/','main');await evaluate(`localStorage.removeItem('graduation-story:progress:v1')`);await navigate(b,'http://127.0.0.1:4173/?navigation=1','main');await wait(`document.querySelector('.cover-sheet')`);pass('Preview navigazione non attivabile in produzione');
 for(const file of await readdir(new URL('../../dist/assets/',import.meta.url))){if(file.endsWith('.js'))assert.doesNotMatch(await readFile(new URL('../../dist/assets/'+file,import.meta.url),'utf8'),/demo-intro|Simula completamento|Pagina dimostrativa/)}
 assert.deepEqual(b.errors,[]);pass('Build senza contenuti demo e console senza errori');console.log(`SUCCESS ${checks} controlli navigazione`);
}finally{await b.close()}
