import test from 'node:test';
import assert from 'node:assert/strict';
import { photographicMemories, chapter03Sequence, validateMemories } from '../src/config/chapter-03.js';
import { memoryAssetURL, createMemoryImages } from '../src/chapters/chapter-03/memory-images.js';
import { createNavigation } from '../src/services/navigation.js';
test('Cinque ricordi ordinati, titoli esatti e nessuna didascalia',()=>{
 assert.deepEqual(photographicMemories.map(m=>m.title),['Inizio del percorso','Impegno e studio','Voi due dentro il percorso','Crescita personale','Verso il traguardo']);
 assert.ok(photographicMemories.every(m=>m.image===null&&m.fit==='contain'&&!('caption'in m)&&!('description'in m)));
 assert.equal(chapter03Sequence().length,8);assert.equal(chapter03Sequence(photographicMemories.slice(0,2)).length,5);
 assert.throws(()=>validateMemories([photographicMemories[0],photographicMemories[0]]));assert.throws(()=>validateMemories([{...photographicMemories[0],caption:'test'}]));
});
test('Percorsi locali e base path',()=>{
 assert.equal(memoryAssetURL(null),null);assert.equal(memoryAssetURL('/assets/images/chapter-03/memory-01.webp','/thesis/'),'/thesis/assets/images/chapter-03/memory-01.webp');
 for(const path of ['https://example.com/image.jpg','data:image/png;base64,test','assets/images/chapter-03/../other.webp','//external/image.jpg'])assert.equal(memoryAssetURL(path),null);
});
test('Caricamento/preload deduplicato, immagini invalide, errore e destroy',async()=>{
 const requested=[],loader=createMemoryImages({createImage:()=>{const image={naturalWidth:10,naturalHeight:20};requested.push(image);return image}});
 const a=loader.load('assets/images/chapter-03/a.webp');assert.equal(a,loader.load('assets/images/chapter-03/a.webp'));assert.equal(requested.length,1);requested[0].onload();assert.equal(await a,requested[0]);
 const bad=loader.load('assets/images/chapter-03/b.webp');requested[1].onerror();assert.equal(await bad,null);
 const empty=loader.load('assets/images/chapter-03/c.webp');requested[2].naturalWidth=0;requested[2].onload();assert.equal(await empty,null);
 const pending=loader.load('assets/images/chapter-03/d.webp');loader.destroy();assert.equal(await pending,null);assert.equal(requested[3].onload,null);assert.equal(await loader.load('assets/images/chapter-03/a.webp'),null);
});
test('Otto scene: limiti, ritorno dalla prima fotografia, concorrenza e reset',async()=>{
 const scenes=chapter03Sequence(),registry=[{id:'chapter-03',scenes:scenes.map((s,order)=>({id:s.id,order,type:'narrative',advance:'read',component:'results',available:true}))}];
 const n=createNavigation({registry});assert.equal(n.canNavigatePrevious(),false);
 await n.next();await n.next();assert.equal(n.getCurrentScene().id,photographicMemories[0].id);await n.previous();assert.equal(n.getCurrentScene().id,'chapter-03-02');
 while(n.canNavigateNext())await n.next();assert.equal(n.canNavigateNext(),false);assert.equal(await n.next(),false);n.reset();assert.equal(n.getCurrentScene().id,'chapter-03-01');n.destroy();
});
