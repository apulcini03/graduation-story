import {createResultsScene} from './chapter-03.js';
import {createMemoryScene} from './memory-scene.js';
import {createCelebrationScene} from './celebration-scene.js';
import {chapter03Sequence,photographicMemories,celebrationScene} from '../../config/chapter-03.js';
export const chapter03Contents = chapter03Sequence();
export {proofEvidence} from './chapter-03-evidence.js';
/** Shared rendering and motion for story and development adapter. */
export function createChapter03Page(host, content, {images,memories=photographicMemories,evidence,restoreCelebration=false}) {
  const page=content.kind==='celebration'?createCelebrationScene(host,content):content.kind==='photograph'?createMemoryScene(host,content,{index:memories.findIndex(m=>m.id===content.id),memories,images}):createResultsScene(host,content,evidence);
  if(restoreCelebration&&content.id===celebrationScene.id){page.reveal.finish();page.reveal={static:true,finish:()=>{},destroy:()=>{}}}
  return page;
}
