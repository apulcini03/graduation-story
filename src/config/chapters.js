import { introduction } from './introduction.js';
export const chapters = [
  { id: 'cover', scenes: [{ id: 'cover', order: 0, component: 'cover', type: 'interactive', advance: 'complete', available: true, revisit: false }] },
  { id: 'introduction', scenes: introduction.map((content,order) => ({ id:content.id, order, component:'introduction', type:'narrative', advance:'read', available:true, navigation:content.navigation })) },
  ...['chapter-01','chapter-02','chapter-03','conclusions','appendix','acknowledgments'].map(id => ({ id, scenes: [{ id: `${id}-01`, order: 0, component: null, type: 'narrative', advance: 'read', available: false }] })),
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
