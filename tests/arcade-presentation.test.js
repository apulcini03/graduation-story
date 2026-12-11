import test from 'node:test';
import assert from 'node:assert/strict';
import {createArcadePresentation, PRESENTATION as S} from '../src/chapters/chapter-02/arcade-presentation.js';
const reachResults = p => { assert.equal(p.victory(), true); assert.equal(p.ready(), true); assert.equal(p.returnToThesis(), true); assert.equal(p.results(), true); };
test('La presentazione richiede COMPLETED senza modificare il modello', () => {
 let completed=false;const p=createArcadePresentation(()=>completed);
 assert.equal(p.getState(),S.GAMEPLAY);assert.equal(p.victory(),false);assert.equal(p.ready(),false);assert.equal(p.returnToThesis(),false);assert.equal(p.results(),false);assert.equal(p.completeChapter(),false);
 completed=true;reachResults(p);assert.equal(completed,true);
});
test('Ordine obbligatorio e blocco dei doppi comandi di vittoria/ritorno', () => {
 const p=createArcadePresentation(()=>true);
 assert.equal(p.returnToThesis(),false);assert.equal(p.victory(),true);assert.equal(p.victory(),false);assert.equal(p.results(),false);assert.equal(p.completeChapter(),false);
 assert.equal(p.ready(),true);assert.equal(p.ready(),false);assert.equal(p.getState(),S.VICTORY_READY);
 assert.equal(p.returnToThesis(),true);assert.equal(p.returnToThesis(),false);assert.equal(p.completeChapter(),false);assert.equal(p.results(),true);
});
test('Il completamento narrativo è distinto e consentito una sola volta per partita', () => {
 const p=createArcadePresentation(()=>true);reachResults(p);assert.equal(p.completeChapter(),true);assert.equal(p.completeChapter(),false);
 p.reset();reachResults(p);assert.equal(p.completeChapter(),true);
});
test('Reset da ogni fase ripristina GAMEPLAY, destroy impedisce callback tardive', () => {
 for(let phase=0;phase<=4;phase++){
  const p=createArcadePresentation(()=>true);for(const action of ['victory','ready','returnToThesis','results'].slice(0,phase))assert.equal(p[action](),true);
  p.reset();assert.equal(p.getState(),S.GAMEPLAY);assert.equal(p.results(),false);assert.equal(p.completeChapter(),false);
  p.destroy();assert.equal(p.victory(),false);assert.equal(p.ready(),false);assert.equal(p.returnToThesis(),false);assert.equal(p.completeChapter(),false);
 }
});
