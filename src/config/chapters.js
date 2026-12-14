import { chapter03Sequence, celebrationScene } from './chapter-03.js';
import { conclusionsScenes } from './conclusions.js';
import { introduction } from './introduction.js';
export const chapters = [
  { id: 'cover', scenes: [{ id: 'cover', order: 0, component: 'cover', type: 'interactive', advance: 'complete', available: true, revisit: false }] },
  { id: 'introduction', scenes: introduction.map((content,order) => ({ id:content.id, order, component:'introduction', type:'narrative', advance:'read', available:true, navigation:content.navigation })) },
  {id:'chapter-01',scenes:[{id:'chapter-01-01',order:0,component:'exam-introduction',type:'narrative',advance:'read',available:true,navigation:{nextLabel:"Inizia l'esame."}},{id:'chapter-01-quiz',order:1,component:'quiz',type:'interactive',advance:'complete',available:true,controls:{next:false,previous:false,position:false}},{id:'chapter-01-result',order:2,component:'exam-result',type:'narrative',advance:'read',available:true}]},
  {id:'chapter-02', scenes:[
    {id:'chapter-02-01',order:0,component:'arcade-introduction',type:'narrative',advance:'read',available:true,navigation:{nextLabel:'INIZIA LA PROVA'},controls:{pageNumber:false}},
    {id:'chapter-02-game',order:1,component:'arcade',type:'interactive',advance:'complete',available:true,controls:{next:false,previous:false,position:false}},
  ]},
  {id:'chapter-03',scenes:chapter03Sequence().map((content,order)=>({id:content.id,order,component:'chapter-three',type:content.id===celebrationScene.id?'interactive':'narrative',advance:content.id===celebrationScene.id?'complete':'read',available:true,controls:{position:false,next:content.id!==celebrationScene.id},navigation:{nextLabel:'PROSEGUI'}}))},
  { id: 'conclusions', scenes: conclusionsScenes() },
  {id:'ending',scenes:[{id:'story-ending',order:0,component:'ending',type:'narrative',advance:'read',available:true,terminal:true,controls:{next:false,previous:false,position:false}}]},
];

export function orderedScenes(registry) {
  const ids = new Set();
  const chapterIds = new Set();
  return registry.flatMap(chapter => {
    if (!chapter.id || chapterIds.has(chapter.id)) throw new Error('Capitolo duplicato o privo di ID');
    chapterIds.add(chapter.id);
    const orders = new Set();
    return [...chapter.scenes].sort((a,b) => a.order-b.order).map(scene => {
      if (!scene.id || ids.has(scene.id) || !Number.isInteger(scene.order) || orders.has(scene.order)
        || !['narrative','interactive'].includes(scene.type) || !['read','complete'].includes(scene.advance)
        || (scene.available && !scene.component)) throw new Error('Scena non valida');
      ids.add(scene.id); orders.add(scene.order);
      return Object.freeze({ ...scene, chapterId: chapter.id });
    });
  });
}
