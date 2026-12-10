import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {connect,navigate} from './cdp.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223');let count=0;
const pass=text=>{count++;console.log('PASS '+text)};
try {
 for(const[width,height]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1440,900]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<1000,deviceScaleFactor:1});
  await navigate(b,'http://127.0.0.1:5173/?arcade=1&debug=1&step=1','.virtual-console');
  const result=await b.evaluate(`(async()=>{
   await document.fonts.ready;
   const {drawCollectible,spriteColors,collectibleSprites}=await import('/src/chapters/chapter-02/arcade-sprites.js');
   const {collectibleDefinitions}=await import('/src/config/chapter-02.js');
   const board=document.querySelector('.arcade-board canvas'),ctx=board.getContext('2d');
   const colors={'terea-azure':[121,212,236],coffee:[141,81,46],'lady-dior':[233,166,189]};
   const errors=[],positions=[],signatures=[];
   for(const item of collectibleDefinitions.filter(item=>item.initial)){
    const icon=document.querySelector('[data-item-id="'+item.id+'"] canvas');
    const sample=document.createElement('canvas');sample.width=sample.height=32;
    drawCollectible(sample.getContext('2d'),item.sprite,0,0,spriteColors(board),32);
    const expected=sample.getContext('2d').getImageData(0,0,32,32).data;
    if(icon.width!==32||icon.height!==32||icon.getContext('2d').imageSmoothingEnabled)errors.push('inventory geometry/smoothing');
    if(JSON.stringify([...expected])!==JSON.stringify([...icon.getContext('2d').getImageData(0,0,32,32).data]))errors.push('inventory pixels');
    const found=[];for(let y=0;y<11;y++)for(let x=0;x<13;x++){
     const actual=ctx.getImageData(x*32,y*32,32,32).data,rgb=colors[item.id];
     if(!Array.from({length:1024},(_,i)=>i*4).some(i=>actual[i]===rgb[0]&&actual[i+1]===rgb[1]&&actual[i+2]===rgb[2]))continue;
     found.push({x,y});for(let i=0;i<expected.length;i+=4)if(expected[i+3]===255&&[0,1,2,3].some(c=>expected[i+c]!==actual[i+c]))errors.push('board pixels '+item.id);
    }
    if(found.length!==1)errors.push('item count '+item.id);positions.push(...found);
    if([...expected].some((alpha,i)=>i%4===3&&alpha!==0&&alpha!==255))errors.push('antialiasing');
    signatures.push([...expected].filter((_,i)=>i%4!==3).reduce((sum,n)=>sum+n,0));
   }
   const cap=document.querySelector('[data-item-id=graduation-cap]');
   const needed=[...document.querySelectorAll('.arcade-board canvas,.arcade-inventory li,button')];
   return{errors,positions,signatures,backing:[board.width,board.height],ratio:board.offsetWidth/board.offsetHeight,locked:cap.dataset.state,capCanvas:!!cap.querySelector('canvas'),hasCap:!!collectibleSprites.cap,scroll:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight+1,clipped:needed.some(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5})};
  })()`);
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.backing,[416,352]);assert.ok(Math.abs(result.ratio-208/176)<.001);assert.equal(result.positions.length,3);assert.equal(new Set(result.signatures).size,3);assert.equal(result.locked,'LOCKED');assert.equal(result.capCanvas,false);assert.equal(result.hasCap,true);assert.equal(result.scroll,false);assert.equal(result.clipped,false);
  if(width===320){await b.evaluate(`document.querySelector('.arcade-debug').hidden=true`);const shot=await b.send('Page.captureScreenshot',{format:'png'});await writeFile('/private/tmp/step1043/mobile-small.png',Buffer.from(shot.data,'base64'))}
  pass('Sprite nativi condivisi mappa/inventario, nitidezza, cap bloccato e no-scroll '+width+'x'+height);
 }
 assert.deepEqual(b.errors,[]);pass('Nessun errore JavaScript/console');console.log('SUCCESS '+count+' controlli grafica collezionabili');
} finally {await b.close()}
