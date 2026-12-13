import test from 'node:test';
import assert from 'node:assert/strict';
import {celebrationScene,chapter03Sequence,photographicMemories} from '../src/config/chapter-03.js';
import {createChapterCompletion} from '../src/chapters/chapter-03/chapter-completion.js';
import {chapters} from '../src/config/chapters.js';
import {createNavigation} from '../src/services/navigation.js';
test('Ottava scena celebrativa, testi esatti, ricordi invariati e Capitolo III indisponibile',()=>{
 const s=chapter03Sequence();assert.equal(s.length,8);assert.equal(s[7],celebrationScene);assert.equal(s[6].id,photographicMemories[4].id);
 assert.equal(celebrationScene.title,'Valutazione complessiva');assert.equal(celebrationScene.distinction,'DOTTORESSA');assert.equal(celebrationScene.text,'Alla luce dei risultati ottenuti, del percorso affrontato e della determinazione dimostrata, non resta che celebrare il traguardo raggiunto.');assert.equal(celebrationScene.closing,'Eppure, le conclusioni di questa tesi devono ancora essere scritte.');assert.ok(chapters.find(c=>c.id==='chapter-03').scenes.every(s=>!s.available));
});
test('Callback narrativo solo su consenso esplicito, idempotente per ciclo, reset e destroy',()=>{
 const events=[],c=createChapterCompletion(event=>events.push(event));assert.equal(c.complete(false),false);assert.equal(events.length,0);assert.equal(c.complete(true),true);assert.equal(c.complete(true),false);assert.deepEqual(events,[{chapterId:'chapter-03',status:'completed'}]);c.reset();assert.equal(c.complete(true),true);assert.equal(events.length,2);c.destroy();c.reset();assert.equal(c.complete(true),false);
});
test('Navigazione dall’ultima foto alla celebrazione, ritorno e nessuna destinazione futura',async()=>{
 const scenes=chapter03Sequence(),n=createNavigation({registry:[{id:'chapter-03',scenes:scenes.map((s,order)=>({id:s.id,order,available:true,component:'results',type:'narrative',advance:'read'}))}]});
 for(let i=0;i<6;i++)await n.next();assert.equal(n.getCurrentScene().id,photographicMemories[4].id);await n.next();assert.equal(n.getCurrentScene().id,celebrationScene.id);assert.equal(await n.next(),false);await n.previous();assert.equal(n.getCurrentScene().id,photographicMemories[4].id);n.reset();assert.equal(n.getCurrentScene().id,scenes[0].id);n.destroy();
});
