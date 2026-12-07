import test from 'node:test';
import assert from 'node:assert/strict';
import { arcadeConfig, collectibleDefinitions, spawnRules } from '../src/config/chapter-02.js';
import { createSpawner, optimalCollectionRoute } from '../src/chapters/chapter-02/arcade-spawn.js';
import { createCollection, validateCollectibles } from '../src/chapters/chapter-02/arcade-collectibles.js';
import { createArcadeModel } from '../src/chapters/chapter-02/arcade-model.js';
import { shortestDistance, neighbors, DIRECTIONS, isWalkable } from '../src/chapters/chapter-02/arcade-map.js';
const map=arcadeConfig.map,start={x:6,y:5};
export const seeded = (seed=42) => () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function route(from,to){const queue=[[from,[]]],seen=new Set();for(const [cell,path] of queue){if(cell.x===to.x&&cell.y===to.y)return path;for(const next of neighbors(map,cell)){const key=`${next.x},${next.y}`;if(seen.has(key))continue;seen.add(key);const d=Object.keys(DIRECTIONS).find(d=>cell.x+DIRECTIONS[d].x===next.x&&cell.y+DIRECTIONS[d].y===next.y);queue.push([next,[...path,d]])}}}
function verify(spawn){assert.equal(spawn.positions.length,3);assert.equal(new Set(spawn.positions.map(c=>`${c.x},${c.y}`)).size,3);for(const cell of spawn.positions){assert.ok(isWalkable(map,cell));assert.ok(shortestDistance(map,start,cell)>0&&Number.isFinite(shortestDistance(map,start,cell)))}}
test('Configurazione: ID univoci, nomi, riferimenti grafici e tocco riservato',()=>{
 assert.equal(validateCollectibles(collectibleDefinitions).length,4);assert.deepEqual(collectibleDefinitions.map(item=>item.id),['terea-azure','coffee','lady-dior','graduation-cap']);
 for(const bad of [[],[...collectibleDefinitions,collectibleDefinitions[0]],collectibleDefinitions.map(i=>({...i,id:'same'})),collectibleDefinitions.map(i=>({...i,name:''})),collectibleDefinitions.map(i=>({...i,sprite:'unknown'})),collectibleDefinitions.map(i=>({...i,initial:true}))])assert.throws(()=>validateCollectibles(bad));
});
test('Percorso ottimale: confronto con tutte le sei permutazioni',()=>{
 const points=[{x:1,y:1},{x:11,y:1},{x:1,y:9}],d=(a,b)=>shortestDistance(map,a,b);
 const lengths=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)if(new Set([a,b,c]).size===3)lengths.push(d(start,points[a])+d(points[a],points[b])+d(points[b],points[c]));
 assert.equal(optimalCollectionRoute(start,points,d),Math.min(...lengths));assert.throws(()=>optimalCollectionRoute(start,[],d));
});
test('1000 spawn riproducibili: validità, bilanciamento, distribuzione e statistiche',()=>{
 const spawn=createSpawner(map,spawnRules,seeded()),repeat=createSpawner(map,spawnRules,seeded());
 let valid=0,fallback=0;const lengths=[],layouts=new Set();
 for(let i=0;i<1000;i++){const result=spawn();verify(result);assert.deepEqual(result,repeat());assert.ok(result.balanced);valid++;fallback+=Number(result.fallback);lengths.push(result.routeLength);layouts.add(JSON.stringify(result.positions));
 for(const cell of result.positions)assert.ok(shortestDistance(map,start,cell)>=4);
 for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)assert.ok(shortestDistance(map,result.positions[a],result.positions[b])>=5);
 }
 assert.ok(layouts.size>900);console.log('SPAWN_STATS '+JSON.stringify({simulations:1000,valid,invalid:1000-valid,fallback,min:Math.min(...lengths),mean:lengths.reduce((a,b)=>a+b)/1000,max:Math.max(...lengths),distinct:layouts.size}));
});
test('Fallback deterministico: RNG non valido, zero tentativi e obiettivi impossibili',()=>{
 const fallback=createSpawner(map,{...spawnRules,attempts:0},seeded())();verify(fallback);assert.equal(fallback.fallback,true);assert.equal(fallback.balanced,true);
 assert.deepEqual(createSpawner(map,spawnRules,()=>NaN)().positions,fallback.positions);assert.deepEqual(createSpawner(map,spawnRules,()=>{throw Error('rng')})().positions,fallback.positions);
 const relaxed=createSpawner(map,{...spawnRules,attempts:0,minStart:999})();// Balanced targets must never invalidate a game.
 verify(relaxed);assert.equal(relaxed.balanced,false);
 assert.throws(()=>createSpawner(['#####','#S..#','#####']));
});
test('Raccolta automatica in tutti i sei ordini, eventi unici e movimento dopo 3/3',()=>{
 for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  const m=createArcadeModel(map,{random:seeded(10)}),items=m.getCollectibles(),events=[];const off=m.subscribe(e=>{events.push(e);if(e.item)e.item.name='tampered'});m.start();
  // Reaching an item by a path may collect another en route; all orders of targets remain legal.
  for(const index of order)for(const d of route(m.getSnapshot().position,items[index].position))assert.ok(m.move(d));
  assert.equal(m.getCollectedCount(),3);assert.equal(m.areInitialCollectiblesCollected(),true);assert.equal(m.isCompleted(),false);assert.equal(m.getSnapshot().status,'PLAYING');assert.equal(events.filter(e=>e.type==='collected').length,3);assert.equal(events.filter(e=>e.type==='initial-collection-complete').length,1);
  assert.deepEqual(m.getInventory().map(i=>i.state),['COLLECTED','COLLECTED','COLLECTED','LOCKED']);assert.equal(m.getCollectibles().length,0);
  for(const d of route(m.getSnapshot().position,start))m.move(d);assert.equal(events.length,4);assert.ok(m.move('LEFT'));off();
 }
});
test('Snapshot protetti, collisioni senza raccolta, reset completo e unsubscribe',()=>{
 const m=createArcadeModel(map,{random:seeded()}),events=[];const off=m.subscribe(e=>events.push(e));const original=m.getCollectibles();const s=m.getSnapshot();s.collectibles[0].position.x=0;s.inventory[0].collected=true;
 assert.deepEqual(m.getCollectibles(),original);m.start();assert.equal(m.move('UP'),false);assert.equal(events.length,0);assert.equal(m.getCollectedCount(),0);
 for(const d of route(start,original[0].position))m.move(d);assert.ok(events.length);off();const count=events.length;
 m.reset();assert.equal(m.getCollectedCount(),0);assert.equal(m.getSnapshot().moves,0);assert.equal(m.getSnapshot().status,'READY');assert.equal(m.getInventory()[3].state,'LOCKED');assert.equal(m.areInitialCollectiblesCollected(),false);m.start();for(const d of route(start,m.getCollectibles()[0].position))m.move(d);assert.equal(events.length,count);
});

test('Stato degli oggetti: ogni ordine esatto, nessun duplicato, tocco sempre bloccato',()=>{
 for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  const positions=[{x:1,y:1},{x:11,y:1},{x:1,y:9}],c=createCollection(collectibleDefinitions,positions),ids=[];assert.equal(positions.length,3);
  for(const index of order){const events=c.collect(positions[index]);ids.push(events[0].item.id);assert.deepEqual(c.collect(positions[index]),[])}
  assert.deepEqual(ids,order.map(index=>collectibleDefinitions[index].id));assert.equal(c.areInitialCollectiblesCollected(),true);assert.equal(c.getInventory()[3].state,'LOCKED');
 }
});
