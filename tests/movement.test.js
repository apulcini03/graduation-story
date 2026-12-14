import test from 'node:test';import assert from 'node:assert/strict';
import {createArcadeModel} from '../src/chapters/chapter-02/arcade-model.js';
import {createArcadeMovement} from '../src/chapters/chapter-02/arcade-movement.js';
import {createArcadeGameLoop} from '../src/chapters/chapter-02/arcade-game-loop.js';
import {arcadeConfig} from '../src/config/chapter-02.js';
function game(){const model=createArcadeModel(arcadeConfig.map,{random:()=>0});model.start();return{model,m:createArcadeMovement(model)}}
test('STEP 10.3: idle, interpolazione e commit atomico a 250 ms',()=>{const{model,m}=game();m.advance(500);assert.equal(model.getSnapshot().moves,0);m.request('LEFT');m.advance(125);assert.deepEqual(m.getSnapshot().visual,{x:5.5,y:5});assert.deepEqual(model.getSnapshot().position,{x:6,y:5});m.advance(125);assert.deepEqual(model.getSnapshot().position,{x:5,y:5});assert.ok(m.isActive());});
test('Indipendenza da frame rate 30/60/120 Hz',()=>{const results=[];for(const hz of [30,60,120]){const{model,m}=game();m.request('LEFT');for(let i=0;i<hz;i++)m.advance(1000/hz);results.push(model.getSnapshot().moves);assert.ok(Math.abs(m.getSnapshot().visual.x-2)<1e-10)}assert.deepEqual(results,[4,4,4]);});
test('Buffer al primo incrocio, sostituzione richieste e inversione al centro',()=>{const{model,m}=game();m.request('LEFT');m.advance(100);m.request('UP');assert.equal(m.getSnapshot().requested,'UP');m.advance(400);assert.deepEqual(model.getSnapshot().position,{x:4,y:5});assert.equal(m.getSnapshot().current,'UP');m.advance(250);assert.deepEqual(model.getSnapshot().position,{x:4,y:4});m.advance(100);m.request('RIGHT');m.request('DOWN');m.advance(150);assert.deepEqual(model.getSnapshot().position,{x:4,y:3});m.advance(250);assert.deepEqual(model.getSnapshot().position,{x:4,y:4});});
test('Pareti, input invalido, frame lunghi limitati, nessun salto diretto',()=>{const{model,m}=game();assert.equal(m.request('DIAGONAL'),false);m.request('UP');assert.equal(m.isActive(),false);m.request('LEFT');m.advance(90000);assert.equal(model.getSnapshot().moves,2);m.advance(500);m.advance(500);assert.deepEqual(model.getSnapshot().position,{x:1,y:5});assert.equal(m.isActive(),false);});
test('Pausa a metà cella, ripresa esatta e stop al centro successivo',()=>{const{model,m}=game();m.request('LEFT');m.advance(100);m.pause();const s=m.getSnapshot();assert.equal(m.request('RIGHT'),false);m.advance(500);assert.deepEqual(m.getSnapshot(),s);m.resume();m.advance(150);assert.deepEqual(model.getSnapshot().position,{x:5,y:5});assert.equal(m.isActive(),false);m.advance(500);assert.equal(model.getSnapshot().moves,1);m.request('RIGHT');assert.equal(m.isActive(),true);});
test('Raccolta solo all’arrivo e più commit adiacenti nello stesso update',()=>{const model=createArcadeModel(arcadeConfig.map,{random:()=>0}),m=createArcadeMovement(model),events=[];model.start();model.subscribe(e=>events.push(e));const item=model.getCollectibles()[0]; // Drive a BFS route to a configured item.
 const queue=[[model.getSnapshot().position,[]]],seen=new Set();let route;
 const {map}=arcadeConfig;const dirs={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]};
 for(const[p,path]of queue){if(p.x===item.position.x&&p.y===item.position.y){route=path;break}for(const[d,[dx,dy]]of Object.entries(dirs)){const n={x:p.x+dx,y:p.y+dy},k=`${n.x},${n.y}`;if('.S'.includes(map[n.y]?.[n.x]||'#')&&!seen.has(k)){seen.add(k);queue.push([n,[...path,d]])}}}
 for(const d of route){m.request(d);m.advance(249);const before=model.getCollectedCount();m.advance(1);if(model.getSnapshot().position.x===item.position.x&&model.getSnapshot().position.y===item.position.y)assert.equal(model.getCollectedCount(),before+1)}
 assert.ok(events.some(e=>e.item?.id===item.id));const before=model.getSnapshot().moves;m.request('RIGHT');m.advance(500);assert.ok(model.getSnapshot().moves-before<=2);
});
test('Scheduler unico, idle, sospensione e destroy senza callback tardivi',()=>{const{model,m}=game(),pending=new Map();let id=0,renders=0,suspends=0;const loop=createArcadeGameLoop({movement:m,render:()=>renders++,onSuspend:()=>{suspends++;m.pause()},request:fn=>{pending.set(++id,fn);return id},cancel:id=>pending.delete(id)});const frame=time=>{const [key,fn]=pending.entries().next().value;pending.delete(key);fn(time)};
 loop.wake();assert.equal(pending.size,0);m.request('LEFT');loop.wake();loop.wake();assert.equal(pending.size,1);frame(0);frame(125);assert.equal(model.getSnapshot().moves,0);frame(5000);assert.equal(suspends,1);assert.equal(pending.size,0);m.resume();loop.wake();frame(5100);frame(5225);assert.equal(model.getSnapshot().moves,1);assert.equal(pending.size,0);
 m.request('LEFT');loop.wake();const late=[...pending.values()][0];loop.destroy();m.destroy();late(9999);assert.equal(pending.size,0);const moves=model.getSnapshot().moves;m.request('RIGHT');m.advance(500);assert.equal(model.getSnapshot().moves,moves);assert.ok(renders>0);
});
test('Reset in transito elimina direzioni, pausa e avanzamento residuo',()=>{const{model,m}=game();m.request('LEFT');m.advance(100);m.pause();m.reset();model.reset();model.start();m.advance(500);assert.deepEqual(m.getSnapshot().visual,{x:6,y:5});assert.equal(m.getSnapshot().requested,null);assert.equal(m.getSnapshot().paused,false);assert.equal(model.getSnapshot().moves,0);});
test('Due raccolte nello stesso frame e terza raccolta: eventi adiacenti senza vittoria',()=>{
 const rules={minStart:1,minPair:1,routeMin:0,routeMax:100,attempts:0};
 const model=createArcadeModel(arcadeConfig.map,{rules,random:()=>0}),events=[];model.start();model.subscribe(e=>events.push(e));const m=createArcadeMovement(model);m.request('LEFT');m.advance(500);
 assert.equal(model.getCollectedCount(),2);assert.equal(events.filter(e=>e.type==='collected').length,2);assert.deepEqual(model.getSnapshot().position,{x:4,y:5});
 m.request('RIGHT');m.advance(500);m.advance(250);assert.equal(model.getCollectedCount(),3);assert.equal(events.filter(e=>e.type==='initial-collection-complete').length,1);assert.equal(model.isCompleted(),false);assert.equal(m.isActive(),true);
});
test('Frame di background senza pausa: clock riallineato, nessun recupero o salto',()=>{
 const {model,m}=game(),pending=new Map();let id=0;const loop=createArcadeGameLoop({movement:m,render:()=>{},request:fn=>{pending.set(++id,fn);return id},cancel:id=>pending.delete(id)});
 const frame=t=>{const [key,fn]=pending.entries().next().value;pending.delete(key);fn(t)};
 m.request('LEFT');loop.wake();frame(0);frame(100);const before=m.getSnapshot().visual;frame(50000);assert.deepEqual(m.getSnapshot().visual,before);assert.equal(m.getSnapshot().paused,false);assert.equal(pending.size,1);frame(50150);assert.equal(model.getSnapshot().moves,1);loop.destroy();m.destroy();
});
