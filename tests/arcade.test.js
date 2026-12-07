import test from 'node:test';
import assert from 'node:assert/strict';
import { arcadeConfig } from '../src/config/chapter-02.js';
import { createArcadeModel } from '../src/chapters/chapter-02/arcade-model.js';
import { validateMap, reachableCells, shortestDistance, spawnCandidates, pathComplexity, isValidCoordinate, isWalkable } from '../src/chapters/chapter-02/arcade-map.js';
const map = arcadeConfig.map;
test('Tilemap originale: dimensioni, connettività, simmetria e circuiti', () => {
  const info = validateMap(map); assert.equal(info.width, 13); assert.equal(info.height, 11);
  assert.equal(info.walkable, info.reachable); assert.equal(reachableCells(map, info.start).length, info.walkable);
  assert.ok(pathComplexity(map).cycles > 0); assert.equal(pathComplexity(map).components, 1);
  for (const row of map) assert.equal(row, [...row].reverse().join(''));
});
test('Rifiuto di mappe malformate, simboli, partenze, bordi e aree isolate', () => {
  for (const bad of [[], ['##','#S#','###'], ['###','#.#','###'], ['#####','#SS.#','#####'], ['###','#S?','###'], ['#.#','#S#','###'], ['#####','#S#.#','#####'], [null]]) assert.throws(() => validateMap(bad));
});
test('BFS, distanze minime e candidati senza spawn', () => {
  const start = {x:6,y:5}; assert.equal(shortestDistance(map,start,{x:1,y:5}),5);
  assert.equal(shortestDistance(map,start,start),0); assert.equal(shortestDistance(map,start,{x:0,y:0}),Infinity);
  assert.equal(shortestDistance(map,{x:-1,y:0},start),Infinity);
  const cells=spawnCandidates(map,start,{minDistance:4,occupied:[{x:1,y:5}]});
  assert.ok(cells.length); for(const cell of cells){assert.ok(shortestDistance(map,start,cell)>=4);assert.notDeepEqual(cell,{x:1,y:5})}
  for(const cell of [{x:-1,y:0},{x:13,y:2},{x:1.5,y:2},null]) assert.equal(isValidCoordinate(map,cell),false);
});
test('READY, avvio esplicito, movimenti nelle quattro direzioni e reset', () => {
  const m=createArcadeModel(map);assert.equal(m.getSnapshot().status,'READY');assert.equal(m.move('LEFT'),false);
  assert.equal(m.start(),true);assert.equal(m.start(),false);
  for(const direction of ['LEFT','LEFT','UP','DOWN','RIGHT','RIGHT'])assert.equal(m.move(direction),true);
  assert.equal(m.getSnapshot().moves,6);assert.deepEqual(m.getSnapshot().position,{x:6,y:5});
  assert.equal(m.move('UP'),false);assert.equal(m.move('DIAGONAL'),false);assert.equal(m.move('toString'),false);
  assert.equal(m.getSnapshot().moves,6);assert.equal(m.isCompleted(),false);
  m.reset();assert.equal(m.getSnapshot().moves,0);assert.equal(m.getSnapshot().direction,null);assert.equal(m.getSnapshot().status,'READY');
});
test('Snapshot e configurazione non possono alterare lo stato interno',()=>{
  const rows=[...map],m=createArcadeModel(rows);rows[5]='#############';m.start();
  const snapshot=m.getSnapshot();snapshot.position.x=0;snapshot.initialPosition.y=0;snapshot.status='COMPLETED';
  assert.deepEqual(m.getSnapshot().position,{x:6,y:5});assert.equal(m.move('LEFT'),true);
  assert.equal(m.getSnapshot().status,'PLAYING');
});
test('Esplorazione di tutte le celle: nessun movimento attraversa pareti o bordi',()=>{
  const m=createArcadeModel(map);m.start();const visited=new Set();
  const reverse={UP:'DOWN',DOWN:'UP',LEFT:'RIGHT',RIGHT:'LEFT'};
  function visit(){const p=m.getSnapshot().position;visited.add(`${p.x},${p.y}`);
    for(const direction of Object.keys(reverse)){if(!m.canMove(direction))continue;m.move(direction);const next=m.getSnapshot().position;assert.ok(isWalkable(map,next));if(!visited.has(`${next.x},${next.y}`))visit();m.move(reverse[direction])}}
  visit();assert.equal(visited.size,validateMap(map).walkable);assert.equal(m.isCompleted(),false);
});
