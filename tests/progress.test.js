import test from 'node:test';import assert from 'node:assert/strict';
import { createProgressService,initialProgress,validateProgress } from '../src/services/progress.js';
const scenes=['a','b','c'].map(id=>({id,available:true}));
function memory(){const data=new Map([['other','keep']]);return{data,getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}
test('Primo accesso, round trip, soli campi consentiti e reset selettivo',()=>{
 const storage=memory(),p=createProgressService({scenes,storage});assert.equal(p.load(),null);
 const value=initialProgress(scenes);assert.ok(p.save({...value,candidate:'Dato non salvabile'}));assert.deepEqual(p.load(),value);
 assert.ok(![...storage.data.values()].join('').includes('Dato non salvabile'));p.reset();assert.equal(storage.data.get('other'),'keep');assert.equal(p.load(),null);
});
test('Corruzione, versione incompatibile, scena sconosciuta e sblocco incoerente',()=>{
 const storage=memory(),p=createProgressService({scenes,storage,key:'test'});
 for(const value of ['{',JSON.stringify({version:99}),JSON.stringify({...initialProgress(scenes),currentScene:'unknown'}),JSON.stringify({...initialProgress(scenes),unlocked:['a','c']})]){storage.setItem('test',value);assert.equal(p.load(),null)}
 assert.equal(validateProgress({...initialProgress(scenes),unlocked:['a','b'],currentScene:'b'},scenes),null);
});
test('Storage negato o quota esaurita non interrompono il percorso',()=>{
 const p=createProgressService({scenes,storage:()=>{throw Error('denied')}});
 assert.equal(p.load(),null);assert.equal(p.save(initialProgress(scenes)),false);assert.equal(p.reset(),false);
});
test('Ripristino coerente dopo completamento e nessuna condivisione di array',()=>{
 const value={version:1,currentScene:'b',completed:['a'],unlocked:['a','b'],status:'in-progress'};
 const result=validateProgress(value,scenes);result.completed.push('b');assert.deepEqual(value.completed,['a']);
});
