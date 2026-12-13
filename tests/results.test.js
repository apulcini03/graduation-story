import test from 'node:test';
import assert from 'node:assert/strict';
import {resultsScenes,hasExperimentalEvidence,experimentalResults} from '../src/config/chapter-03.js';
import {chapters} from '../src/config/chapters.js';
import {createNavigation} from '../src/services/navigation.js';
test('Risultati: contenuti, ordine e prove effettivamente richieste',()=>{
 assert.deepEqual(resultsScenes.map(s=>s.id),['chapter-03-01','chapter-03-02']);assert.equal(resultsScenes[0].title,'Risultati sperimentali');assert.equal(resultsScenes[1].closing,'Tutte le prove sono state superate brillantemente.');assert.equal(experimentalResults.quiz,'30 E LODE');
 for(const value of [undefined,{}, {quizCompleted:true},{arcadeCompleted:true}])assert.equal(hasExperimentalEvidence(value),false);
 assert.equal(hasExperimentalEvidence({quizCompleted:true,arcadeCompleted:true}),true);assert.ok(chapters.find(c=>c.id==='chapter-03').scenes.every(s=>!s.available));
});
test('Navigazione risultati in memoria: ordine, ritorno, concorrenza, reset e destroy',async()=>{
 let release;const registry=[{id:'chapter-03',scenes:resultsScenes.map((s,order)=>({id:s.id,order,available:true,component:'results',type:'narrative',advance:'read'}))}];
 const n=createNavigation({registry,render:()=>new Promise(r=>release=r)});assert.equal(n.canNavigatePrevious(),false);const pending=n.next();assert.equal(await n.next(),false);release();assert.equal(await pending,true);assert.equal(n.canNavigateNext(),false);const prev=n.previous();release();await prev;assert.equal(n.getCurrentScene().id,resultsScenes[0].id);n.reset();n.destroy();assert.equal(await n.next(),false);
});
