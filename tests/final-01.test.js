import {personalLetter} from '../src/config/conclusions.js';
import {letterBlocks} from '../src/chapters/conclusions/letter-content.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chapters,orderedScenes} from '../src/config/chapters.js';
import {createNavigation} from '../src/services/navigation.js';
import {validateProgress,createProgressService} from '../src/services/progress.js';
import {CONCLUSIONS_INTRO,CONCLUSIONS_LETTER,normalizeConclusionsCheckpoint,normalizeLetterAnchor,letterReadingAnchor} from '../src/chapters/conclusions/conclusions-checkpoint.js';
import {createLetterModel} from '../src/chapters/conclusions/letter-model.js';
const scenes=orderedScenes(chapters),ids=scenes.filter(s=>s.available).map(s=>s.id);
function saved(id,checkpoint){const i=ids.indexOf(id);return{version:1,currentScene:id,unlocked:ids.slice(0,i+1),completed:ids.slice(0,i),status:'in-progress',...(checkpoint?{chapterStates:{conclusions:{version:1,checkpoint,anchor:{block:'paragraph-1',offset:30}}}}:{})}}
test('FINAL 01: sequenza lineare, Ringraziamenti rimossi, Appendice indisponibile',()=>{
 assert.deepEqual(chapters.map(c=>c.id),['cover','introduction','chapter-01','chapter-02','chapter-03','conclusions','ending']);
 assert.ok(scenes.filter(s=>s.chapterId==='conclusions').every(s=>s.available));assert.equal(scenes.at(-1).available,true);
});
test('Conclusioni bloccate fino al completamento narrativo III, idempotenza e successore diretto',async()=>{
 const n=createNavigation({registry:chapters,restored:saved('chapter-03-celebration')});assert.equal(await n.goTo(CONCLUSIONS_INTRO),false);assert.equal(n.canNavigateNext(),false);
 assert.equal(n.completeScene(),true);assert.equal(n.completeScene(),false);assert.equal(await n.next(),true);assert.equal(n.getCurrentScene().id,CONCLUSIONS_INTRO);assert.equal(n.completeScene(),false);
});
test('Busta: idoneità distinta da completamento; apertura interrotta ripristina LETTER_READY',async()=>{
 const n=createNavigation({registry:chapters,restored:saved(CONCLUSIONS_LETTER)});assert.equal(n.completeScene(),false);
 assert.equal(n.setConclusionsCheckpoint({checkpoint:'COMPLETED'}),false);assert.equal(n.setConclusionsCheckpoint({checkpoint:'LETTER_READY'}),true);
 const clean=validateProgress(n.getSnapshot(),scenes);assert.equal(clean.chapterStates.conclusions.checkpoint,'LETTER_READY');assert.ok(!clean.completed.includes(CONCLUSIONS_LETTER));
 assert.equal(n.completeScene(),true);assert.equal(n.completeScene(),false);assert.equal(n.getSnapshot().chapterStates.conclusions.checkpoint,'COMPLETED');assert.equal(n.canNavigateNext(),true);assert.equal(await n.next(),true);assert.equal(n.getCurrentScene().id,'story-ending');assert.equal(n.getSnapshot().status,'complete');
});
test('Checkpoint v1: introduzione, busta, posizione originale e completamento',()=>{
 for(const [id,checkpoint]of [[CONCLUSIONS_INTRO,'INTRODUCTION'],[CONCLUSIONS_LETTER,'ENVELOPE_CLOSED'],[CONCLUSIONS_LETTER,'LETTER_READY']]){
  const clean=validateProgress(saved(id,checkpoint),scenes);assert.equal(clean.currentScene,id);assert.equal(clean.chapterStates.conclusions.checkpoint,checkpoint);
 }
 const data=saved(CONCLUSIONS_LETTER,'LETTER_READY');data.completed.push(CONCLUSIONS_LETTER);assert.equal(validateProgress(data,scenes).chapterStates.conclusions.checkpoint,'COMPLETED');
});
test('Whitelist dei riferimenti: nessun testo, numero pagina o dato personale',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const p=createProgressService({scenes,storage});const data=saved(CONCLUSIONS_LETTER,'LETTER_READY');Object.assign(data.chapterStates.conclusions,{text:'private',page:77,candidate:'private'});
 assert.equal(p.save(data),true);const raw=[...values.values()][0];assert.doesNotMatch(raw,/private|text|page|candidate/);assert.deepEqual(p.load().chapterStates.conclusions.anchor,{block:'paragraph-1',offset:30});
});
test('Riferimenti corrotti, limiti, saluto opzionale e checkpoint incoerenti',()=>{
 assert.equal(normalizeLetterAnchor({block:'removed',offset:3}),null);assert.equal(normalizeLetterAnchor({block:'greeting',offset:-1}),null);assert.deepEqual(normalizeLetterAnchor({block:'greeting',offset:999}),personalLetter.greeting?{block:'greeting',offset:Math.min(999,personalLetter.greeting.length)}:null);
 assert.deepEqual(letterReadingAnchor({block:'paragraph-1',offset:30}),{block:letterBlocks(personalLetter).findIndex(b=>b.id==='paragraph-1'),offset:30});
 assert.equal(normalizeConclusionsCheckpoint({version:1,checkpoint:'COMPLETED'},saved(CONCLUSIONS_LETTER)).checkpoint,'ENVELOPE_CLOSED');
 assert.equal(normalizeConclusionsCheckpoint({version:99,checkpoint:'LETTER_READY'},saved(CONCLUSIONS_LETTER)).checkpoint,'ENVELOPE_CLOSED');
 assert.equal(normalizeConclusionsCheckpoint({},saved('chapter-03-celebration')),null);
});
test('Progressi precedenti conservati; riferimenti ai Ringraziamenti rimossi selettivamente',()=>{
 for(const id of ['introduction-01','chapter-01-result','chapter-02-game','chapter-03-celebration']){const d=saved(id);assert.ok(validateProgress(d,scenes));assert.deepEqual(validateProgress(d,scenes).completed,d.completed)}
 const d=saved(CONCLUSIONS_LETTER,'LETTER_READY');d.completed.push(CONCLUSIONS_LETTER,'acknowledgments-01');d.unlocked.push('acknowledgments-01');d.currentScene='acknowledgments-01';d.status='complete';
 const clean=validateProgress(d,scenes);assert.equal(clean.currentScene,CONCLUSIONS_LETTER);assert.ok(clean.completed.includes(CONCLUSIONS_LETTER));assert.ok(!JSON.stringify(clean).includes('acknowledgments'));
});
test('Ripresa indipendente dalle pagine responsive e completamento già registrato',()=>{
 let events=0;const m=createLetterModel(()=>events++,{anchor:{block:2,offset:30},completed:true});
 m.setPages([[{block:0,start:0,end:10}],[{block:2,start:0,end:20}],[{block:2,start:20,end:50}]]);assert.equal(m.getSnapshot().index,2);assert.equal(m.complete(),false);assert.equal(events,0);
 m.setPages([[{block:0,start:0,end:10},{block:2,start:0,end:50}]]);assert.equal(m.getSnapshot().index,0);assert.equal(m.complete(),false);assert.equal(events,0);
});
test('Storage negato/corrotto e callback obsoleti non scrivono progressi',async()=>{
 const p=createProgressService({scenes,storage:()=>{throw Error('denied')}});assert.equal(p.load(),null);assert.equal(p.save(saved(CONCLUSIONS_LETTER)),false);
 let release,writes=0;const n=createNavigation({registry:chapters,restored:saved(CONCLUSIONS_INTRO),progress:{save(){writes++}},render:()=>new Promise(r=>release=r)});
 const run=n.next();assert.equal(n.setConclusionsCheckpoint({checkpoint:'LETTER_READY'}),false);n.destroy();release();await run;assert.equal(writes,0);assert.equal(n.completeScene(),false);
});
test('Storia senza indice e preview separata: nessun accesso storage nei componenti condivisi',async()=>{
 const story=await readFile(new URL('../src/chapters/chapter-03/chapter-03-story.js',import.meta.url),'utf8'),arcade=await readFile(new URL('../src/chapters/chapter-02/arcade-experience.js',import.meta.url),'utf8');assert.doesNotMatch(story,/createChapterIndex|Indice/);assert.doesNotMatch(arcade,/createChapterIndex|showIndex/);
 const preview=await readFile(new URL('../src/chapters/conclusions/conclusions.js',import.meta.url),'utf8');assert.doesNotMatch(preview,/localStorage|createProgressService/);
});

test('Una posizione di lettura non deriva progressivamente all’indietro a ogni reimpaginazione',()=>{
 const m=createLetterModel(()=>{}, {anchor:{block:1,offset:30}});
 m.setPages([[{block:1,start:20,end:40}],[{block:1,start:40,end:80}]]);
 m.setPages([[{block:1,start:0,end:35}],[{block:1,start:35,end:80}]]);
 assert.deepEqual(m.getSnapshot().anchor,{block:1,offset:30});assert.equal(m.getSnapshot().index,0);
});
