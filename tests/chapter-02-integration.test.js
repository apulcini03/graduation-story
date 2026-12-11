import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,orderedScenes} from '../src/config/chapters.js';
import {arcadeConfig} from '../src/config/chapter-02.js';
import {createNavigation} from '../src/services/navigation.js';
import {createProgressService,validateProgress,PROGRESS_KEY,PREVIEW_PROGRESS_KEY} from '../src/services/progress.js';
import {createArcadeModel} from '../src/chapters/chapter-02/arcade-model.js';
import {createArcadePresentation} from '../src/chapters/chapter-02/arcade-presentation.js';
import {normalizeArcadeCheckpoint,ARCADE_SCENE} from '../src/chapters/chapter-02/chapter-02-checkpoint.js';
const scenes=orderedScenes(chapters),ids=scenes.filter(s=>s.available).map(s=>s.id);
function saved(id,checkpoint){const n=ids.indexOf(id);return{version:1,currentScene:id,completed:ids.slice(0,n),unlocked:ids.slice(0,n+1),status:'in-progress',...(checkpoint?{chapterStates:{'chapter-02':{version:1,checkpoint}}}:{})}}
function storage(){const data=new Map([['unrelated','keep']]);return{data,getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}

test('Capitolo II disponibile ma bloccato prima della prova I; nessun salto con goTo',async()=>{
 const n=createNavigation({registry:chapters});assert.equal(await n.goTo('chapter-02-01'),false);assert.equal(await n.goTo(ARCADE_SCENE),false);
 n.completeScene();while(n.getCurrentScene().id!=='chapter-01-quiz')assert.equal(await n.next(),true);
 assert.equal(n.canNavigateNext(),false);assert.equal(await n.goTo('chapter-02-01'),false);n.completeScene();assert.equal(await n.next(),true);assert.equal(await n.next(),true);
 assert.equal(n.getCurrentScene().id,'chapter-02-01');assert.equal(n.getSnapshot().chapterStates['chapter-02'].checkpoint,'INTRODUCTION');
 assert.equal(await n.next(),true);assert.equal(n.getCurrentScene().id,ARCADE_SCENE);assert.equal(n.canNavigateNext(),false);
});
test('Checkpoint ordinati, completamento soltanto dopo il verbale e callback idempotente',()=>{
 const n=createNavigation({registry:chapters,restored:saved(ARCADE_SCENE)});
 assert.equal(n.completeScene(),false);assert.equal(n.setChapterCheckpoint('CHAPTER_RESULTS'),false);assert.equal(n.setChapterCheckpoint('VICTORY_READY'),true);assert.equal(n.setChapterCheckpoint('VICTORY_READY'),false);
 assert.equal(n.completeScene(),false);assert.equal(n.setChapterCheckpoint('CHAPTER_RESULTS'),true);assert.equal(n.completeScene(),true);assert.equal(n.completeScene(),false);
 assert.equal(n.getSnapshot().chapterStates['chapter-02'].checkpoint,'COMPLETED');assert.equal(n.canNavigateNext(),false);
 const ii=n.getChapterProgress().find(c=>c.id==='chapter-02'),iii=n.getChapterProgress().find(c=>c.id==='chapter-03');assert.equal(ii.completed,true);assert.equal(iii.eligible,true);assert.equal(iii.available,false);assert.equal(iii.unlocked,false);
});
test('Ripresa v1 precedenti conserva Introduzione e Capitolo I',()=>{
 for(const id of ['introduction-01','introduction-04','chapter-01-result']){const old=saved(id);assert.deepEqual(validateProgress(old,scenes),old)}
 const old=saved('chapter-02-01');const migrated=validateProgress(old,scenes);assert.deepEqual(migrated.completed,old.completed);assert.deepEqual(migrated.unlocked,old.unlocked);assert.equal(migrated.chapterStates['chapter-02'].checkpoint,'INTRODUCTION');
});
test('Dati incoerenti/corrotti: nessun accesso anticipato, nessuna perdita del prefisso valido',()=>{
 const early=saved('chapter-01-result');early.chapterStates={'chapter-02':{version:1,checkpoint:'COMPLETED'}};assert.equal(validateProgress(early,scenes).chapterStates,undefined);
 for(const value of [null,{version:99,checkpoint:'VICTORY_READY'},{version:1,checkpoint:'UNKNOWN'},{version:1,checkpoint:'COMPLETED'}]){
  const data=saved(ARCADE_SCENE);data.chapterStates={'chapter-02':value};const clean=validateProgress(data,scenes);assert.deepEqual(clean.completed,data.completed);assert.equal(clean.chapterStates['chapter-02'].checkpoint,'GAMEPLAY');
 }
 assert.equal(validateProgress({...saved('chapter-02-01'),unlocked:['cover','chapter-02-01']},scenes),null);
});
test('Round trip dei checkpoint nella chiave esistente; whitelist e nessuna coordinata/dato personale',()=>{
 const s=storage(),p=createProgressService({scenes,storage:s});
 for(const checkpoint of ['GAMEPLAY','VICTORY_READY','CHAPTER_RESULTS']){
  const value=saved(ARCADE_SCENE,checkpoint);value.candidate='private';value.chapterStates['chapter-02'].position={x:2,y:4};value.chapterStates.other={secret:true};
  assert.equal(p.save(value),true);assert.equal(p.load().chapterStates['chapter-02'].checkpoint,checkpoint);
  assert.doesNotMatch(s.data.get(PROGRESS_KEY),/candidate|private|position|secret|other/);
 }
 assert.deepEqual([...s.data.keys()],['unrelated',PROGRESS_KEY]);p.reset();assert.equal(s.data.get('unrelated'),'keep');assert.equal(p.load(),null);
});
test('Storage negato e preview isolata non impediscono checkpoint e completamento in memoria',()=>{
 const s=storage(),main=createProgressService({scenes,storage:s}),preview=createProgressService({key:PREVIEW_PROGRESS_KEY,scenes,storage:s});main.save(saved(ARCADE_SCENE,'VICTORY_READY'));preview.save(saved('chapter-02-01'));preview.reset();assert.equal(main.load().chapterStates['chapter-02'].checkpoint,'VICTORY_READY');
 const n=createNavigation({registry:chapters,restored:saved(ARCADE_SCENE),progress:createProgressService({scenes,storage:()=>{throw Error('denied')}})});
 assert.equal(n.setChapterCheckpoint('VICTORY_READY'),true);assert.equal(n.setChapterCheckpoint('CHAPTER_RESULTS'),true);assert.equal(n.completeScene(),true);
});
test('Ripristino esplicito COMPLETED: inventario 4/4, nessuna raccolta o vittoria simulata',()=>{
 for(const phase of ['VICTORY_READY','CHAPTER_RESULTS','COMPLETED']){
  const m=createArcadeModel(arcadeConfig.map),events=[];m.subscribe(e=>events.push(e));assert.equal(m.restoreCompleted(phase),true);
  assert.equal(m.isCompleted(),true);assert.equal(m.getCollectedCount(),4);assert.deepEqual(m.getCollectibles(),[]);assert.ok(m.getInventory().every(i=>i.state==='COLLECTED'&&i.position===null));assert.equal(m.getSnapshot().moves,0);assert.deepEqual(events,[]);assert.equal(m.move('LEFT'),false);assert.equal(m.restoreCompleted(phase),false);
  m.reset();assert.equal(m.isCompleted(),false);assert.equal(m.getSnapshot().finalCollectible.state,'LOCKED');assert.equal(m.getCollectibles().length,3);
 }
});
test('Ripristino rifiuta phase invalide e partite già avviate; presentazione ripresa senza riemettere completamento',()=>{
 const m=createArcadeModel(arcadeConfig.map);assert.equal(m.restoreCompleted('GAMEPLAY'),false);m.start();assert.equal(m.restoreCompleted('COMPLETED'),false);
 for(const checkpoint of ['VICTORY_READY','CHAPTER_RESULTS','COMPLETED']){
  const p=createArcadePresentation(()=>true);assert.equal(p.restore(checkpoint),true);assert.equal(p.restore(checkpoint),false);
  if(checkpoint==='VICTORY_READY'){assert.equal(p.returnToThesis(),true);assert.equal(p.results(),true)}
  assert.equal(p.completeChapter(),checkpoint!=='COMPLETED');assert.equal(p.completeChapter(),false);
 }
});
test('Snapshot e checkpoint non permettono mutazioni esterne',()=>{
 const n=createNavigation({registry:chapters,restored:saved(ARCADE_SCENE,'VICTORY_READY')});const snapshot=n.getSnapshot();snapshot.chapterStates['chapter-02'].checkpoint='COMPLETED';snapshot.completed.push(ARCADE_SCENE);assert.equal(n.getSnapshot().chapterStates['chapter-02'].checkpoint,'VICTORY_READY');assert.ok(!n.getSnapshot().completed.includes(ARCADE_SCENE));
});
test('Consultazione tramite stesso motore conserva completamenti e blocca destinazioni indisponibili',async()=>{
 const data=saved(ARCADE_SCENE,'CHAPTER_RESULTS');data.completed.push(ARCADE_SCENE);const n=createNavigation({registry:chapters,restored:data});
 assert.equal(await n.goTo('chapter-02-01'),true);assert.ok(n.getSnapshot().completed.includes(ARCADE_SCENE));assert.equal(await n.next(),true);assert.equal(n.getSnapshot().chapterStates['chapter-02'].checkpoint,'COMPLETED');assert.equal(await n.goTo('chapter-03-01'),false);
});
test('Navigazioni concorrenti, checkpoint obsoleti e destroy non scrivono progressi',async()=>{
 let resolve,writes=0;const n=createNavigation({registry:chapters,restored:saved(ARCADE_SCENE),render:()=>new Promise(r=>resolve=r),progress:{save(){writes++}}});
 const move=n.goTo('chapter-02-01');assert.equal(await n.previous(),false);assert.equal(n.setChapterCheckpoint('VICTORY_READY'),false);n.destroy();resolve();assert.equal(await move,false);assert.equal(writes,0);assert.equal(n.completeScene(),false);
});
