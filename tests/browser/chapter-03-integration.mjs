import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import {connect, navigate} from './cdp.mjs';
import {chapter02Fixture} from '../helpers/chapter-02-progress.js';
import {chapters, orderedScenes} from '../../src/config/chapters.js';
import {chapter03Sequence} from '../../src/config/chapter-03.js';

const b = await connect('http://127.0.0.1:9223');
const base = process.env.STORY_URL || 'http://127.0.0.1:5173/';
const key = 'graduation-story:progress:v1';
const contents = chapter03Sequence();
const ids = orderedScenes(chapters).filter(s => s.available).map(s => s.id);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let checks = 0;
const pass = label => { checks++; console.log('PASS ' + label); };
async function wait(test) {
  const end = Date.now() + 18000;
  while (!await test()) {
    if (Date.now() > end) throw new Error('Timeout integrazione Capitolo III');
    await b.send('Page.captureScreenshot', {format:'jpeg', quality:1, clip:{x:0,y:0,width:1,height:1,scale:1}});
    await delay(20);
  }
}
const ready = () => wait(() => b.evaluate(`!!document.querySelector('[data-scene-id]')&&!document.querySelector('.scene-host').hasAttribute('inert')`));
const stored = () => b.evaluate(`JSON.parse(localStorage.getItem('${key}'))`);
async function resume() {
  await navigate(b, base, '.resume-page');
  await b.evaluate(`document.querySelector('.resume-page button').click()`);
  await ready();
}
async function seed(id, mutate = p => p) {
  await navigate(b, base, 'main');
  const fixture = chapter02Fixture('COMPLETED'), n = ids.indexOf(id);
  const progress = mutate({...fixture.progress, currentScene:id, completed:ids.slice(0,n), unlocked:ids.slice(0,n+1)});
  await b.evaluate(`localStorage.setItem('${key}',${JSON.stringify(JSON.stringify(progress))});localStorage.setItem('${key}:quiz:v1',${JSON.stringify(JSON.stringify(fixture.quiz))})`);
  await resume();
}
async function click(id) {
  await b.evaluate(`document.querySelector('[data-navigation="${id}"]').click()`);
  await ready();
}
async function layout() {
  const result = await b.evaluate(`({ok:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1,
    bad:[...document.querySelectorAll('.inside-page h1,.inside-page p,.inside-page h2,.memory-frame,.academic-emblem,button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(e=>e.className),
    touch:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.width>=44}),
    width:document.querySelector('.inside-page').getBoundingClientRect().width})`);
  assert.equal(result.ok,true,JSON.stringify(result)); assert.deepEqual(result.bad,[]); assert.ok(result.touch); assert.ok(result.width<=480.1);
}
try {
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for (const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]) {
    await b.send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});
    await seed(contents[0].id);
    await b.evaluate(`window.__chapterIIIShifts=0;new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)__chapterIIIShifts+=entry.value}).observe({type:'layout-shift'})`);
    for (const [i,scene] of contents.entries()) {
      assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),scene.id);
      assert.equal(await b.evaluate(`document.activeElement.matches('.inside-page')`),true);
      assert.equal((await stored()).currentScene,scene.id);
      await layout();
      if(i<7) await click('next');
    }
    assert.ok(!(await stored()).completed.includes(contents[7].id));
    await click('chapter-complete'); await layout();
    assert.ok(await b.evaluate('__chapterIIIShifts')<.01,'Layout shift nelle otto scene e Conclusioni');
    assert.ok((await stored()).completed.includes(contents[7].id));
    pass('Otto scene principali, focus, touch, passaggio alle Conclusioni e no-scroll '+width+'×'+height);
  }
  await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
  for (const scene of contents) {
    await seed(scene.id); await resume();
    assert.equal((await stored()).currentScene,scene.id);
    assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),scene.id);
    if(scene.kind==='celebration') assert.equal(await b.evaluate(`document.querySelector('.celebration-page').dataset.revealState`),'complete');
  }
  pass('Refresh delle otto scene e ripristino statico della celebrazione');
  await seed(contents[7].id,p=>({...p,completed:[...p.completed,contents[7].id]}));
  assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),'conclusions-introduction');
  await b.evaluate(`document.querySelector('[data-conclusions-action=next]').click()`); await ready();
  assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),'conclusions-envelope');
  assert.ok((await stored()).completed.includes(contents[7].id));
  pass('Ripresa lineare dopo III completato senza perdita del completamento');
  await seed(contents[0].id,p=>({...p,currentScene:'chapter-03-removed',completed:[...p.completed,'chapter-03-removed'],unlocked:[...p.unlocked,'chapter-03-removed']}));
  assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),contents[0].id);
  await click('next'); assert.equal((await stored()).currentScene,contents[1].id);
  assert.ok((await stored()).completed.includes('chapter-02-game'));
  pass('Identificatore rimosso: fallback alla prima scena con prove preservate');

  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await seed(contents[6].id);
  await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);
  await wait(()=>b.evaluate(`document.querySelector('.celebration-page')?.dataset.revealState==='revealing'`));
  assert.equal((await stored()).currentScene,contents[6].id);
  assert.equal((await stored()).chapterStates['chapter-03'].presentation,'CELEBRATION');
  await resume();
  assert.equal((await stored()).currentScene,contents[7].id);
  assert.equal(await b.evaluate(`document.querySelector('.celebration-page').dataset.revealState`),'complete');
  pass('Refresh durante reveal: checkpoint precedente e intento separato, ripresa finale immediata');
  await click('previous'); await resume();
  assert.equal((await stored()).currentScene,contents[6].id);
  assert.equal(await b.evaluate(`document.querySelector('[data-scene-id]').dataset.sceneId`),contents[6].id);
  pass('Ritorno alla quinta foto: intento consumato e refresh sulla fotografia');
  await seed(contents[0].id);
  const before = await stored();
  await b.evaluate(`document.querySelector('[data-navigation=next]').click();document.querySelector('[data-navigation=next]').click()`);
  assert.equal((await stored()).currentScene,before.currentScene);
  await ready(); assert.equal((await stored()).currentScene,contents[1].id);
  await click('previous'); assert.equal((await stored()).currentScene,contents[0].id);
  pass('Checkpoint solo al termine del reveal, blocco pressioni multiple e Indietro');

  if(base.includes(':5173')) {
    await b.evaluate(`(async()=>{const {mountStory}=await import('/src/services/story.js');window.__disposeIII=mountStory(document.querySelector('#app'))})()`);
    await b.evaluate(`document.querySelector('.resume-page button').click()`); await ready();
    await b.evaluate(`document.querySelector('[data-navigation=next]').click();window.__disposeIII()`);
    const snapshot = await stored(); await delay(2000);
    assert.deepEqual(await stored(),snapshot);
    assert.equal(await b.evaluate(`document.querySelectorAll('[data-scene-id]').length`),0);
    pass('Destroy durante transizione: nessun checkpoint o callback tardivo');
    await seed(contents[6].id);
    await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);
    await wait(()=>b.evaluate(`document.querySelector('.celebration-page')?.dataset.revealState==='revealing'`));
    await b.evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`);
    const opacity = await b.evaluate(`getComputedStyle(document.querySelector('.celebration-distinction')).opacity`);
    await delay(250); assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('.celebration-distinction')).opacity`),opacity);
    await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1}); await layout();
    await b.evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`); await ready(); await layout();
    pass('Sospensione/ripresa e resize durante celebrazione senza scroll');
    const file=new URL('../../src/chapters/chapter-03/academic-emblem.js',import.meta.url),original=await readFile(file,'utf8');
    try {
      await b.evaluate(`window.__chapterIIIHMR=true`); await writeFile(file,original+'\n// Chapter III integration HMR fixture\n');
      let reloaded=false;
      for(let attempt=0;attempt<180;attempt++){
        try{reloaded=await b.evaluate(`!window.__chapterIIIHMR&&!!document.querySelector('.resume-page')`);if(reloaded)break}catch{}
        await delay(100);
      }
      assert.equal(reloaded,true,'HMR deve rimontare la schermata di ripresa');
      await b.evaluate(`document.querySelector('.resume-page button').click()`); await ready();
      assert.equal(await b.evaluate(`document.querySelectorAll('[data-scene-id]').length`),1);
      assert.equal(await b.evaluate(`document.querySelector('.celebration-page').dataset.revealState`),'complete');
      pass('HMR reale: istanza unica, checkpoint e ripristino finale preservati');
    } finally { await writeFile(file,original); }
  }
  assert.deepEqual(b.errors,[]);
  console.log('SUCCESS '+checks+' controlli integrazione Capitolo III');
} finally { await b.close(); }
