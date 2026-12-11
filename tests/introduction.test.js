import test from 'node:test';import assert from 'node:assert/strict';
import { introduction } from '../src/config/introduction.js';
import { chapters,orderedScenes } from '../src/config/chapters.js';
import {validateProgress} from '../src/services/progress.js';
import {createNavigation} from '../src/services/navigation.js';
test('Quattro scene stabili ordinate e destinazioni future indisponibili',()=>{
 assert.deepEqual(introduction.map(s=>s.id),['introduction-01','introduction-02','introduction-03','introduction-04']);
 assert.deepEqual(introduction.map(s=>s.pageNumber),['I','II','III','IV']);
 assert.deepEqual(introduction.map(s=>s.section),['Premessa','Obiettivo dello studio','Metodologia','Avvertenze']);
 const scenes=orderedScenes(chapters);assert.equal(scenes.filter(s=>s.available).length,10);
 assert.equal(scenes.find(s=>s.chapterId==='chapter-01').available,true);
 assert.equal(scenes.find(s=>s.chapterId==='chapter-02').available,true);
 assert.equal(scenes.find(s=>s.chapterId==='chapter-03').available,false);
});
test('Progressi STEP 07 mantengono scena e completamenti senza migrazione distruttiva',()=>{
 const old={version:1,currentScene:'introduction-01',completed:['cover','introduction-01'],unlocked:['cover','introduction-01'],status:'in-progress'};
 assert.deepEqual(validateProgress(old,orderedScenes(chapters)),old);
});
test('Avanti, indietro e accesso alla prima prova dopo la quarta pagina',async()=>{
 const old={version:1,currentScene:'introduction-01',completed:['cover'],unlocked:['cover','introduction-01'],status:'in-progress'};
 const n=createNavigation({registry:chapters,restored:old});
 for(let i=0;i<3;i++)assert.equal(await n.next(),true);
 assert.equal(n.getCurrentScene().id,'introduction-04');assert.equal(await n.next(),true);assert.equal(n.getCurrentScene().id,'chapter-01-01');await n.previous();
 assert.equal(await n.previous(),true);assert.equal(n.getCurrentScene().id,'introduction-03');
});
test('Testi approvati dell’introduzione, senza variazioni narrative',()=>{
 assert.deepEqual(introduction.map(s=>s.title),['Ogni storia ha un inizio.','Una tesi fuori dal comune.','La teoria lascia spazio alla pratica.','Pensavi di aver finito, vero?']);
 assert.deepEqual(introduction.map(s=>s.text),[
  'Il presente elaborato è dedicato a una studentessa che, dopo anni di studio, sacrifici e innumerevoli esami, ha finalmente raggiunto il suo traguardo.',
  'A differenza degli elaborati tradizionali, questo lavoro non richiede una discussione orale, né ulteriori ore di studio.',
  'La candidata sarà sottoposta a due brevi prove sperimentali, necessarie per poter accedere alle conclusioni del presente elaborato.',
  'Gentile Dottoressa, ci dispiace comunicarle che il suo percorso non è ancora ufficialmente concluso.',
 ]);
});
