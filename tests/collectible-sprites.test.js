import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectibleSprites,collectibleSpriteSize,spritePalette,drawCollectible} from '../src/chapters/chapter-02/arcade-sprites.js';
import {collectibleDefinitions,arcadeConfig} from '../src/config/chapter-02.js';
import {createArcadeModel} from '../src/chapters/chapter-02/arcade-model.js';

// Rasterize integer device pixels to catch seams, antialiasing and out-of-bounds paint.
function raster(scale=1) {
 const pixels=Array(32*32).fill('.'),stack=[];let state={scale,x:0,y:0,color:'.'};
 const context={imageSmoothingEnabled:true,
  save(){stack.push({...state,smoothing:this.imageSmoothingEnabled})},
  restore(){const restored=stack.pop();this.imageSmoothingEnabled=restored.smoothing;state=restored},
  translate(x,y){state.x+=x*state.scale;state.y+=y*state.scale},
  scale(x,y){assert.equal(x,y);state.scale*=x},
  set fillStyle(value){state.color=value},
  fillRect(x,y,w,h){const bounds=[state.x+x*state.scale,state.y+y*state.scale,w*state.scale,h*state.scale];assert.ok(bounds.every(Number.isInteger),'Pixel fisici frazionari');const[px,py,width,height]=bounds;assert.ok(px>=0&&py>=0&&px+width<=32&&py+height<=32,'Clipping');for(let row=py;row<py+height;row++)for(let col=px;col<px+width;col++)pixels[row*32+col]=state.color},
 };
 return{context,pixels};
}
const colors=Object.fromEntries(Object.values(spritePalette).map(name=>[name,name]));
test('Quattro sprite originali 32x32, margini trasparenti, palette limitata e definizioni immutabili',()=>{
 assert.equal(collectibleSpriteSize,32);assert.deepEqual(Object.keys(collectibleSprites).sort(),['azure','bag','cap','coffee']);
 for(const rows of Object.values(collectibleSprites)){
  assert.equal(rows.length,32);assert.ok(Object.isFrozen(rows));let painted=0;const used=new Set();
  rows.forEach((row,y)=>{assert.equal(row.length,32);[...row].forEach((code,x)=>{assert.ok(code==='.'||spritePalette[code]);if(code!=='.'){painted++;used.add(code);assert.ok(x>0&&x<31&&y>0&&y<31)}})});
  assert.ok(painted>100&&painted<800);assert.ok(used.size>=4&&used.size<=12);
 }
 assert.ok(Object.isFrozen(collectibleSprites)&&Object.isFrozen(spritePalette));
});
test('Disegno condiviso: stessi pixel nativi in mappa 2x, inventario e overlay',()=>{
 for(const[id,rows]of Object.entries(collectibleSprites)){
  const board=raster(2),inventory=raster(),overlay=raster();
  drawCollectible(board.context,id,0,0,colors,16);
  for(const target of[inventory,overlay])drawCollectible(target.context,id,0,0,colors,32);
  const expected=rows.join('').split('').map(code=>spritePalette[code]||'.');
  assert.deepEqual(board.pixels,expected);assert.deepEqual(inventory.pixels,expected);assert.deepEqual(overlay.pixels,expected);
  for(const target of[board,inventory,overlay])assert.equal(target.context.imageSmoothingEnabled,false);
 }
});
test('Palette condivisa disponibile nei token CSS, colori opachi senza gradienti',async()=>{
 const css=await readFile(new URL('../src/styles/variables.css',import.meta.url),'utf8');
 for(const name of Object.values(spritePalette))assert.match(css,new RegExp('--arcade-'+name+': #[0-9a-f]{6};','i'));
});
test('Il tocco rimane una risorsa grafica: tre oggetti attivi e quarto slot LOCKED',()=>{
 const model=createArcadeModel(arcadeConfig.map);model.start();
 const s=model.getSnapshot();assert.equal(s.collectibles.length,3);assert.ok(s.collectibles.every(item=>item.id!=='graduation-cap'));
 assert.equal(s.inventory.find(item=>item.id==='graduation-cap').state,'LOCKED');
 for(const item of collectibleDefinitions)assert.ok(collectibleSprites[item.sprite]);
});

test('Terea Azure: confezione orizzontale centrata 28×16, fascia bianca inferiore e margini trasparenti',()=>{
 const rows=collectibleSprites.azure,cells=[];
 rows.forEach((row,y)=>[...row].forEach((code,x)=>{if(code!=='.')cells.push({x,y})}));
 const left=Math.min(...cells.map(p=>p.x)),right=Math.max(...cells.map(p=>p.x));
 const top=Math.min(...cells.map(p=>p.y)),bottom=Math.max(...cells.map(p=>p.y));
 assert.deepEqual([left,right,top,bottom],[2,29,8,23]);
 assert.equal((right-left+1)/(bottom-top+1),1.75);assert.equal(left+right,31);assert.equal(top+bottom,31);
 assert.equal(rows[20].slice(3,28),'W'.repeat(25));assert.equal(rows[22].slice(3,28),'W'.repeat(25));
 assert.equal(rows[9].includes('W'),false);assert.ok(rows[10].includes('W'));assert.ok(rows[15].includes('L'));
});
