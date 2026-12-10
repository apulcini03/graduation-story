import test from 'node:test';
import assert from 'node:assert/strict';
import {arcadeConfig,finalSpawnRules} from '../src/config/chapter-02.js';
import {createFinalSpawner} from '../src/chapters/chapter-02/arcade-final-spawn.js';
import {createArcadeModel} from '../src/chapters/chapter-02/arcade-model.js';
import {createArcadeMovement} from '../src/chapters/chapter-02/arcade-movement.js';
import {createPickupReveal} from '../src/chapters/chapter-02/arcade-pickup.js';
import {isWalkable,shortestDistance,walkableCells} from '../src/chapters/chapter-02/arcade-map.js';
import {routeTo,seededRandom} from './helpers/arcade-route.js';
const map=arcadeConfig.map;
function prepared(seed=42,options={}){
 const model=createArcadeModel(map,{random:seededRandom(seed),...options}),events=[];
 model.start();model.subscribe(event=>events.push(event));return{model,events};
}
function collectInitial(model,{closeLast=true,order=[0,1,2]}={}){
 const targets=model.getCollectibles();
 for(const i of order)for(const d of routeTo(map,model.getSnapshot().position,targets[i].position)){
  const before=model.getCollectedCount();assert.equal(model.move(d),true);
  if(model.getCollectedCount()>before){
   const collected=model.getInventory().filter(item=>item.initial&&item.collected);
   // Confirm only newly collected IDs; older IDs are harmless no-ops.
   if(model.getCollectedCount()<3||closeLast)for(const item of collected)model.finishPickup(item.id);
  }
  if(model.areInitialCollectiblesCollected())return;
 }
}
test('Tocco LOCKED, idoneità distinta dal reveal, attivazione unica e snapshot protetti',()=>{
 const{model,events}=prepared();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');assert.equal(model.finishPickup('graduation-cap'),false);
 assert.equal(model.finishPickup('coffee'),false);collectInitial(model,{closeLast:false});
 let s=model.getSnapshot();assert.equal(s.finalEligible,true);assert.equal(s.finalCollectible.position,null);assert.equal(s.collectionTarget,3);assert.equal(s.collectibles.length,0);
 const ids=s.inventory.filter(i=>i.initial).map(i=>i.id);for(const id of ids)model.finishPickup(id);
 s=model.getSnapshot();assert.equal(s.finalCollectible.state,'AVAILABLE');assert.equal(s.collectionTarget,4);assert.equal(s.collectedCount,3);assert.equal(s.status,'PLAYING');
 assert.ok(s.finalSpawn.distance>=10&&s.finalSpawn.distance<=16);assert.equal(s.finalSpawn.fallback,false);
 s.finalCollectible.position.x=0;s.collectibles[0].position.y=0;s.finalSpawn.position.x=0;
 assert.ok(isWalkable(map,model.getSnapshot().finalCollectible.position));
 for(const id of ids)assert.equal(model.finishPickup(id),false);
 assert.equal(events.filter(e=>e.type==='final-unlocked').length,1);assert.equal(model.getCollectibles().length,1);
});
test('Reveal coordinato: terzo overlay, sospensione e callback vecchie non sbloccano altre partite',()=>{
 const{model,events}=prepared();let callback;const reveal=createPickupReveal({overlay:{show(item,done){callback=done},cancel(){},destroy(){},suspend(){},resume(){}},onFinish:item=>model.finishPickup(item.id)});
 collectInitial(model,{closeLast:false});const third=events.filter(e=>e.type==='collected').at(-1).item;
 reveal.start(third);reveal.pause();callback();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');
 reveal.resume();callback();assert.equal(model.getSnapshot().finalCollectible.state,'AVAILABLE');callback();assert.equal(events.filter(e=>e.type==='final-unlocked').length,1);
 reveal.reset();model.reset();model.start();collectInitial(model,{closeLast:false});
 reveal.start(events.filter(e=>e.type==='collected').at(-1).item);const late=callback;reveal.reset();model.reset();model.start();late();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');
 reveal.start(third);const destroyed=callback;reveal.destroy();destroyed();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');
});
test('Spawn finale: BFS 10–16, esclusioni, RNG riproducibile e fallback deterministico',()=>{
 const origin={x:1,y:1},blocked=[{x:11,y:9}];const spawn=createFinalSpawner(map,finalSpawnRules,seededRandom(7)),repeat=createFinalSpawner(map,finalSpawnRules,seededRandom(7));
 for(let i=0;i<100;i++){const a=spawn(origin,blocked);assert.deepEqual(a,repeat(origin,blocked));assert.ok(isWalkable(map,a.position));assert.notDeepEqual(a.position,origin);assert.notDeepEqual(a.position,blocked[0]);assert.equal(a.distance,shortestDistance(map,origin,a.position));assert.ok(a.distance>=10&&a.distance<=16)}
 const first=createFinalSpawner(map,finalSpawnRules,()=>0)(origin);const excluded=createFinalSpawner(map,finalSpawnRules,()=>0)(origin,[first.position]);assert.notDeepEqual(excluded.position,first.position);
 const bad=createFinalSpawner(map,finalSpawnRules,()=>NaN)(origin);assert.equal(bad.fallback,true);assert.deepEqual(bad,createFinalSpawner(map,finalSpawnRules,()=>{throw Error('rng')})(origin));
 const tight=['#####','#S..#','#####'];const fallback=createFinalSpawner(tight)( {x:1,y:1});assert.equal(fallback.distance,2);assert.equal(fallback.fallback,true);
 assert.deepEqual(createFinalSpawner(map,{preferredMin:8,targetMin:100,targetMax:110})(origin),createFinalSpawner(map,{preferredMin:8,targetMin:100,targetMax:110})(origin));
 assert.throws(()=>spawn({x:0,y:0}));assert.throws(()=>spawn(origin,walkableCells(map)));assert.throws(()=>createFinalSpawner(map,{preferredMin:11,targetMin:10,targetMax:16}));
});
test('Raccolta finale atomica, evento unico, 4/4 e nessun movimento o ripresa dopo vittoria',()=>{
 const{model,events}=prepared();collectInitial(model);
 const cap=model.getSnapshot().finalCollectible;for(const d of routeTo(map,model.getSnapshot().position,cap.position))assert.equal(model.move(d),true);
 const s=model.getSnapshot();assert.equal(s.status,'COMPLETED');assert.equal(s.finalCollectible.state,'COLLECTED');assert.equal(s.collectedCount,4);assert.equal(s.collectionTarget,4);assert.equal(s.collectibles.length,0);assert.ok(s.inventory.every(i=>i.state==='COLLECTED'));
 assert.equal(events.filter(e=>e.type==='victory').length,1);assert.equal(model.start(),false);for(const d of ['UP','DOWN','LEFT','RIGHT'])assert.equal(model.move(d),false);
 assert.equal(events.filter(e=>e.type==='collected'&&!e.item.initial).length,1);assert.deepEqual(model.getSnapshot(),s);
});
test('Frame lungo: commit alla cella finale, direzioni vuote, posa ferma e loop inattivo',()=>{
 const{model}=prepared();collectInitial(model);const cap=model.getSnapshot().finalCollectible;
 const path=routeTo(map,model.getSnapshot().position,cap.position);for(const d of path.slice(0,-1))model.move(d);
 const movement=createArcadeMovement(model,{stopOnPickup:true});movement.request(path.at(-1));movement.advance(125);assert.equal(model.isCompleted(),false);
 movement.request('RIGHT');movement.advance(500);const s=movement.getSnapshot();assert.equal(s.mode,'COMPLETED');assert.equal(s.moving,false);assert.equal(s.current,null);assert.equal(s.requested,null);assert.equal(s.pickup,false);assert.deepEqual(s.visual,cap.position);
 assert.equal(movement.request('LEFT'),false);assert.equal(movement.pause(),false);assert.equal(movement.resume(),false);movement.finishPickup();movement.advance(500);assert.deepEqual(movement.getSnapshot(),s);assert.equal(movement.isActive(),false);
 movement.reset();model.reset();model.start();assert.equal(movement.request('LEFT'),true);movement.destroy();
});
test('Tutti gli ordini iniziali, reset nei tre stati e osservatori che resettano durante vittoria',()=>{
 for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const{model}=prepared(10);collectInitial(model,{order});assert.equal(model.getSnapshot().finalCollectible.state,'AVAILABLE');model.reset();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');assert.equal(model.getSnapshot().collectedCount,0);}
 const{model}=prepared();collectInitial(model);const cap=model.getSnapshot().finalCollectible;
 model.subscribe(event=>{if(event.type==='collected'&&!event.item.initial)model.reset()});let wins=0;model.subscribe(e=>{if(e.type==='victory')wins++});
 for(const d of routeTo(map,model.getSnapshot().position,cap.position))model.move(d);assert.equal(wins,0);assert.equal(model.getSnapshot().status,'READY');
});
test('1000 partite riproducibili: spawn iniziale/finale, percorso simulato, vittoria e reset',()=>{
 const distances=[],totals=[];let valid=0,fallback=0;
 for(let seed=1;seed<=1000;seed++){
  const{model,events}=prepared(seed);const initial=model.getCollectibles();assert.equal(new Set(initial.map(i=>JSON.stringify(i.position))).size,3);
  while(!model.areInitialCollectiblesCollected()){
   const from=model.getSnapshot().position,remaining=model.getCollectibles();remaining.sort((a,b)=>shortestDistance(map,from,a.position)-shortestDistance(map,from,b.position));
   const target=remaining[0];for(const d of routeTo(map,from,target.position)){
    const before=model.getCollectedCount();model.move(d);if(model.getCollectedCount()>before)for(const item of model.getInventory().filter(i=>i.initial&&i.collected))model.finishPickup(item.id);
   }
  }
  const s=model.getSnapshot(),cap=s.finalCollectible;assert.equal(cap.state,'AVAILABLE');assert.ok(isWalkable(map,cap.position));assert.notDeepEqual(cap.position,s.position);
  const distance=shortestDistance(map,s.position,cap.position);assert.equal(distance,s.finalSpawn.distance);assert.ok(distance>=10&&distance<=16);distances.push(distance);fallback+=Number(s.finalSpawn.fallback);
  for(const d of routeTo(map,s.position,cap.position))assert.equal(model.move(d),true);
  assert.equal(model.isCompleted(),true);assert.equal(model.getCollectedCount(),4);assert.equal(events.filter(e=>e.type==='victory').length,1);totals.push(model.getSnapshot().moves);valid++;
  model.reset();assert.equal(model.getSnapshot().finalCollectible.state,'LOCKED');assert.equal(model.getCollectedCount(),0);
 }
 const stats=values=>({min:Math.min(...values),mean:values.reduce((a,b)=>a+b)/values.length,max:Math.max(...values)});
 const route=stats(totals);console.log('FINAL_GAME_STATS '+JSON.stringify({simulations:1000,valid,invalid:1000-valid,finalFallback:fallback,capDistance:stats(distances),route,movementSeconds:{min:route.min*.25,mean:route.mean*.25,max:route.max*.25},strategy:'nearest uncollected initial item, stable BFS paths, automatic pickups; then shortest path to cap; reveals excluded'}));
});
