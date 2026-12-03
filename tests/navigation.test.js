import test from 'node:test';
import assert from 'node:assert/strict';
import { createNavigation } from '../src/services/navigation.js';
import { orderedScenes } from '../src/config/chapters.js';
const scene = (id,order,type='narrative',available=true) => ({id,order,type,available,advance:type==='interactive'?'complete':'read',component:available?'inside-page':null});
export const registry = [{id:'a',scenes:[scene('a2',1),scene('a1',0)]},{id:'b',scenes:[scene('b1',0,'interactive'),scene('b2',1),scene('b3',2,'narrative',false)]}];
test('Registro ordinato, ID unici e metadati preservati',()=>{
 assert.deepEqual(orderedScenes(registry).map(s=>s.id),['a1','a2','b1','b2','b3']);
 assert.throws(()=>orderedScenes([{id:'a',scenes:[scene('x',0),scene('x',1)]}]));
});
test('Sequenza, scene multiple, capitolo successivo, blocco interattivo e ritorno',async()=>{
 const n=createNavigation({registry});
 assert.equal(n.canNavigatePrevious(),false); await n.next();await n.next();
 assert.equal(n.getCurrentScene().chapterId,'b');assert.equal(n.canNavigateNext(),false);
 assert.equal(await n.next(),false);assert.equal(n.completeScene('a1'),false);
 n.completeScene();assert.equal(await n.next(),true);assert.equal(n.canNavigateNext(),false);
 await n.previous();assert.equal(n.canNavigateNext(),true);assert.deepEqual(n.getSnapshot().unlocked,['a1','a2','b1','b2']);
});
test('Una transizione, cleanup e callback tardivi non cambiano lo stato',async()=>{
 let resolve; const n=createNavigation({registry,render:()=>new Promise(r=>resolve=r)});
 const move=n.next();assert.equal(await n.next(),false);assert.equal(n.reset(),false);assert.equal(n.completeScene(),false);
 n.destroy();resolve();assert.equal(await move,false);assert.equal(n.getCurrentScene().id,'a1');
});
test('Errore renderer e reset selettivo del servizio',async()=>{
 let reset=0; const n=createNavigation({registry,render:async()=>{throw Error('test')},progress:{reset:()=>reset++,save:()=>{}}});
 assert.equal(await n.next(),false);assert.equal(n.isNavigating,false);n.reset();assert.equal(reset,1);
});
