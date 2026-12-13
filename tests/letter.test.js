import test from 'node:test';
import assert from 'node:assert/strict';
import {personalLetter,validateLetter} from '../src/config/conclusions.js';
import {letterBlocks} from '../src/chapters/conclusions/letter-content.js';
import {paginateLetter,LetterSpaceError} from '../src/chapters/conclusions/letter-pagination.js';
import {createLetterModel} from '../src/chapters/conclusions/letter-model.js';

const config=(paragraphs,greeting=null)=>({greeting,paragraphs});
function paginate(blocks,height=40,width=12){return [...paginateLetter(blocks,{maxHeight:height,lineHeight:10,measure:fs=>fs.reduce((total,f,i)=>total+(i?4:0)+Math.max(1,blocks[f.block].text.slice(f.start,f.end).split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(Array.from(line).length/width)),0))*10,0)})]}
function intact(blocks,pages){for(let b=0;b<blocks.length;b++){const parts=pages.flat().filter(f=>f.block===b);assert.equal(parts.map(f=>blocks[b].text.slice(f.start,f.end)).join(''),blocks[b].text);for(let i=1;i<parts.length;i++)assert.equal(parts[i-1].end,parts[i].start)}}
test('Configurazione neutra valida, saluto opzionale e parametri leggibili',()=>{
 assert.equal(validateLetter(personalLetter),personalLetter);assert.equal(personalLetter.greeting,'Amore mio,');
 assert.equal(letterBlocks(config(['Breve.'])).length,1);assert.equal(letterBlocks(config(['Breve.'],'Saluto,')).length,2);
 for(const bad of [{paragraphs:[null]},{paragraphs:'test'},{greeting:4,paragraphs:[]},{paragraphs:[],typography:{fontSize:'10px'}},{paragraphs:[],typography:{lineHeight:0}},{paragraphs:[],typography:{paragraphGap:'url(test)'}}])assert.throws(()=>validateLetter(bad),TypeError);
});
test('Lettera breve in una pagina e corpo vuoto senza pagine arbitrarie',()=>{
 const blocks=letterBlocks(config(['Testo breve.'],'Saluto,'));const pages=paginate(blocks,100);assert.equal(pages.length,1);intact(blocks,pages);assert.deepEqual(paginate([]),[[]]);
});
test('Numero delle pagine dinamico e ordine dei paragrafi',()=>{
 const blocks=letterBlocks(config(['Primo blocco di esempio.','Secondo blocco dimostrativo.','Terzo blocco.']));const pages=paginate(blocks,30);
 assert.ok(pages.length>1);assert.ok(paginate(blocks,60).length<pages.length);intact(blocks,pages);
 assert.deepEqual(pages.flat().map(f=>f.block),[0,1,2]);
});
test('Preferenza per paragrafi interi quando non entrano nello spazio residuo',()=>{
 const blocks=letterBlocks(config(['Uno due tre.','Quattro cinque sei sette otto nove.']));const pages=paginate(blocks,40);
 assert.equal(pages.length,2);assert.equal(pages[1][0].start,0);assert.equal(pages[1][0].end,blocks[1].text.length);intact(blocks,pages);
});
test('Paragrafo lungo suddiviso senza perdere caratteri, spazi o ritorni a capo',()=>{
 const blocks=letterBlocks(config(['Prima riga.\n\n'+('Una frase con più parole e spazi.  '.repeat(40))+'\nFine.']));const pages=paginate(blocks);
 assert.ok(pages.length>10);intact(blocks,pages);assert.ok(pages.flat().every(f=>f.end>f.start));
});
test('Il saluto condivide la pagina con il primo segmento di un paragrafo lungo',()=>{
 const blocks=letterBlocks(config(['Una frase abbastanza lunga da continuare. '.repeat(20)],'Saluto,'));
 const pages=paginate(blocks,40);assert.equal(pages[0].length,2);assert.equal(pages[0][0].block,0);assert.equal(pages[0][1].block,1);intact(blocks,pages);
});
test('Accenti, apostrofi, punteggiatura e grafemi Unicode preservati',()=>{
 const blocks=letterBlocks(config(['Perché sì, un’altra prova: e\u0301, è, à! 👩🏽‍🎓 — «Testo». '.repeat(20)]));const pages=paginate(blocks,30);intact(blocks,pages);
 const boundaries=new Set([...new Intl.Segmenter('it',{granularity:'grapheme'}).segment(blocks[0].text)].map(s=>s.index).concat(blocks[0].text.length));
 assert.ok(pages.flat().every(f=>boundaries.has(f.start)&&boundaries.has(f.end)));
});
test('Parola molto lunga senza spazi e nessun limite arbitrario al contenuto',()=>{
 const blocks=letterBlocks(config(['L'.repeat(12000)]));const pages=paginate(blocks,40,50);assert.ok(pages.length>=60);intact(blocks,pages);
});
test('Spazio o misurazioni impossibili falliscono in modo finito',()=>{
 const blocks=letterBlocks(config(['Testo']));for(const options of [{maxHeight:0,measure:()=>1},{maxHeight:10,measure:()=>Infinity},{maxHeight:10,measure:()=>20}])assert.throws(()=>[...paginateLetter(blocks,options)],LetterSpaceError);
});
test('Estremi della navigazione, blocco delle richieste concorrenti e snapshot protetto',()=>{
 const model=createLetterModel();assert.equal(model.complete(),false);model.setPages([[{block:0,start:0,end:5}],[{block:0,start:5,end:10}]]);
 assert.equal(model.begin(-1),null);const target=model.begin(1);assert.equal(model.begin(1),null);assert.equal(model.complete(),false);model.commit(target);model.finish();assert.equal(model.begin(1),null);
 const snapshot=model.getSnapshot();snapshot.pages[0][0].end=999;assert.equal(model.getSnapshot().pages[0][0].end,5);
});
test('Reimpaginazione conserva un riferimento al testo, non il numero della pagina',()=>{
 const blocks=letterBlocks(config(['Testo lungo e ripetuto. '.repeat(30)])),model=createLetterModel();model.setPages(paginate(blocks,30));model.commit(model.begin(1));model.finish();model.commit(model.begin(1));model.finish();
 const anchor=model.getSnapshot().anchor;model.setPages(paginate(blocks,70));const page=model.getPage();assert.ok(page.some(f=>f.block===anchor.block&&f.start<=anchor.offset&&f.end>anchor.offset));assert.notEqual(model.getSnapshot().index,2);
});
test('Completamento esclusivo sull’ultima pagina, idempotenza, reflow e reset',()=>{
 const events=[],model=createLetterModel(e=>events.push(e)),pages=[[{block:0,start:0,end:2}],[{block:0,start:2,end:4}]];
 model.setPages(pages);assert.equal(model.complete(),false);model.commit(model.begin(1));model.finish();assert.equal(model.complete(),true);assert.equal(model.complete(),false);
 model.setPages(pages);assert.equal(model.complete(),false);assert.deepEqual(events,[{chapterId:'conclusions',status:'completed'}]);
 model.reset();model.setPages([pages[0]]);assert.equal(model.complete(),true);assert.equal(events.length,2);model.destroy();assert.equal(model.complete(),false);assert.equal(model.setPages(pages),false);
});

test('Una coda di una sola riga riceve abbastanza parole per comporre due righe',()=>{
 const blocks=letterBlocks(config(['aa '.repeat(16)+'fine']));const pages=paginate(blocks,40,12);
 assert.equal(pages.length,2);const tail=pages.at(-1)[0];assert.ok(blocks[0].text.slice(tail.start,tail.end).length>12);intact(blocks,pages);
});
