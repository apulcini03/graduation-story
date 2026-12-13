import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {conclusions, conclusionsScenes, envelopeGeometry} from '../src/config/conclusions.js';
import {createConclusionsModel, CONCLUSIONS_STATES} from '../src/chapters/conclusions/conclusions-model.js';
import {envelopeLayout} from '../src/chapters/conclusions/envelope-layout.js';
import {chapters} from '../src/config/chapters.js';
import {createNavigation} from '../src/services/navigation.js';

test('Contenuti esatti e soltanto due scene, senza lettera definitiva',()=>{
 assert.deepEqual(conclusions.introduction.paragraphs,[
  'Ogni tesi che si rispetti termina con delle conclusioni.',
  'Ma per queste, forse, è arrivato il momento di abbandonare il linguaggio accademico.',
  'Queste ultime parole sono soltanto per te.',
 ]);
 assert.equal(conclusions.introduction.title,'Al termine di questo percorso');
 assert.equal(conclusions.envelope.title,'Una lettera per te');assert.equal(conclusions.envelope.text,'Da aprire con il cuore.');
 assert.deepEqual(conclusionsScenes().map(s=>s.id),['conclusions-introduction','conclusions-envelope']);
 assert.equal(conclusions.controls.open,'APRI LA LETTERA');assert.equal(conclusions.controls.next,'PROSEGUI');
});
test('Stati validi, singola apertura e nessun completamento prima del comando',()=>{
 const m=createConclusionsModel();assert.equal(m.getSnapshot().state,CONCLUSIONS_STATES.INTRODUCTION);
 assert.equal(m.open(),false);assert.equal(m.ready(),false);assert.equal(m.envelope(),true);assert.equal(m.open(),true);
 assert.equal(m.getSnapshot().state,'ENVELOPE_OPENING');assert.equal(m.open(),false);assert.equal(m.envelope(),false);
 assert.equal(m.ready(),true);assert.equal(m.ready(),false);assert.equal(m.open(),false);assert.equal(m.getSnapshot().state,'LETTER_READY');
});
test('Ritorno, ripetizione e reset durante ogni stato',()=>{
 const m=createConclusionsModel();
 for(let i=0;i<3;i++){m.envelope();m.open();if(i===1)m.ready();assert.equal(m.close(),true);assert.equal(m.getSnapshot().state,'ENVELOPE_CLOSED');m.open();m.ready();m.reset();assert.equal(m.getSnapshot().state,'INTRODUCTION')}
});
test('Snapshot protetto e mutazioni disabilitate dopo destroy',()=>{
 const m=createConclusionsModel();assert.throws(()=>{m.getSnapshot().state='LETTER_READY'},TypeError);m.envelope();m.open();m.destroy();
 for(const action of ['open','ready','envelope','close','reset'])assert.equal(m[action](),false);
 assert.equal(m.getSnapshot().state,'ENVELOPE_OPENING');
});
test('Geometria proporzionale: busta, lembo aperto e foglio dentro lo spazio disponibile',()=>{
 for(const [w,h]of [[270,170],[305,218],[348,460],[438,460],[460,460],[240,140]]){
  const g=envelopeLayout(w,h);assert.ok(Math.abs(g.envelopeWidth/g.envelopeHeight-1.6)<1e-8);
  assert.ok(g.envelopeWidth<w);assert.ok(g.top-g.flapHeight>=0);assert.ok(g.top+g.envelopeHeight<h);
  assert.ok(g.sheetWidth<w&&g.sheetHeight<h);assert.ok(Math.abs(g.sheetWidth/g.sheetHeight-envelopeGeometry.sheetRatio)<1e-10);
  for(const [y,s]of [[g.initialY,g.scale],[g.extractedY,g.scale],[0,1]]){
   assert.ok(h/2+y-g.sheetHeight*s/2>=0);assert.ok(h/2+y+g.sheetHeight*s/2<=h);
  }
 }
 for(const args of [[0,100],[100,-1],[NaN,100],[Infinity,100]])assert.throws(()=>envelopeLayout(...args),RangeError);
});
test('Durate centralizzate: intro 1500 ms e apertura 400+700+800+700+400',async()=>{
 const css=await readFile(new URL('../src/styles/variables.css',import.meta.url),'utf8');
 const duration=token=>Number(css.match(new RegExp('--duration-'+token+':\\s*(\\d+)ms'))[1]);
 assert.equal(duration('conclusions-reveal'),1500);
 const phases=['seal','flap','extract','center','exit'].map(name=>duration('envelope-'+name));
 assert.deepEqual(phases,[400,700,800,700,400]);assert.equal(phases.reduce((a,b)=>a+b),3000);
});
test('Navigazione esistente locale, blocco agli estremi e nessuna persistenza',async()=>{
 let writes=0;const registry=[{id:'conclusions',scenes:conclusionsScenes()}],n=createNavigation({registry,render:async()=>{writes++}});
 assert.equal(n.canNavigatePrevious(),false);assert.equal(await n.next(),true);assert.equal(n.canNavigateNext(),false);
 assert.equal(await n.next(),false);assert.equal(await n.previous(),true);assert.equal(writes,2);
 n.destroy();assert.equal(await n.next(),false);
 assert.equal(chapters.find(c=>c.id==='conclusions').scenes.every(s=>!s.available),true);
});
test('Preview esclusivamente DEV, sigillo geometrico e punto futuro senza firma',async()=>{
 const [main,seal,envelope,experience]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/chapters/conclusions/wax-seal.js',import.meta.url),'utf8'),
  readFile(new URL('../src/chapters/conclusions/envelope.js',import.meta.url),'utf8'),readFile(new URL('../src/chapters/conclusions/conclusions.js',import.meta.url),'utf8')]);
 assert.match(main,/import\.meta\.env\.DEV.*get\('conclusions'\)/);assert.match(seal,/<circle/);assert.doesNotMatch(seal,/<text|♥|❤|<image/);
 assert.match(envelope,/data-letter-content/);assert.doesNotMatch(experience,/localStorage|completeScene\(/);assert.match(experience,/createLetterModel\(onChapterComplete\)/);
});
