import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateStrokes} from '../src/animations/signature-strokes.js';
import {signatureDuration} from '../src/animations/signature-animation.js';

const timing={min:2.5,max:4,character:.09};
test('La durata della firma rispetta minimo, adattamento e massimo',()=>{
  assert.equal(signatureDuration('É',timing),2.5);
  assert.equal(signatureDuration('E'.repeat(35),timing),3.15);
  assert.equal(signatureDuration('E'.repeat(100),timing),4);
});
test('Accenti equivalenti e spazi non alterano la durata stimata',()=>{
  assert.equal(signatureDuration('É'.repeat(35),timing),signatureDuration('E\u0301'.repeat(35),timing));
  assert.equal(signatureDuration('E '.repeat(35),timing),signatureDuration('E'.repeat(35),timing));
});
function raster(width,height,paint){const bitmap=new Uint8Array(width*height);for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++)if(paint(x,y))bitmap[y*width+x]=1;return bitmap;}
test('Il raster originale non viene mutato e un tratto spesso resta connesso',()=>{
  const image=raster(20,12,(x,y)=>x>=3&&x<=16&&y>=4&&y<=7);
  const original=new Uint8Array(image);
  const result=estimateStrokes(image,20,12);
  assert.deepEqual(image,original);
  assert.ok(result.paths.length>0&&result.strokeWidth>=4);
  const points=result.paths.flat();
  assert.ok(Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]))>=9);
});
test('Diramazioni, punti e anelli producono tratti finiti senza dipendere dai caratteri',()=>{
  for(const image of [raster(20,20,(x,y)=>x===10||y===10),raster(20,20,(x,y)=>x===4&&y===4),raster(20,20,(x,y)=>x>=4&&x<=15&&y>=4&&y<=15&&(x===4||x===15||y===4||y===15))]){
    const result=estimateStrokes(image,20,20);
    assert.ok(result.paths.length>0);
    assert.ok(result.paths.flat().every(p=>p.every(Number.isFinite)));
    assert.ok(result.paths.flat().every(p=>p[0]>=0&&p[0]<20&&p[1]>=0&&p[1]<20));
  }
});
test('Raster vuoto e dimensioni incoerenti vengono gestiti esplicitamente',()=>{
  assert.deepEqual(estimateStrokes(new Uint8Array(100),10,10).paths,[]);
  assert.throws(()=>estimateStrokes(new Uint8Array(5),10,10),RangeError);
});
