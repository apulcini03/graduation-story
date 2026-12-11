import assert from 'node:assert/strict';
import {connect} from './cdp.mjs';
import {arcadeObserver,createStoryArcadeJourney} from './story-arcade-journey.mjs';
import {finishChapterOne} from './story-first-chapter.mjs';
const b=await connect(process.env.ARCADE_CDP||'http://127.0.0.1:9223'),j=createStoryArcadeJourney(b),base='http://127.0.0.1:5173/';
try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:arcadeObserver+`;Object.defineProperty(window,'localStorage',{get(){throw Error('Storage unavailable')}})`});
 await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await finishChapterOne(b,j,base);
 for(let i=0;i<2;i++){await b.evaluate(`document.querySelector('[data-navigation=next]').click()`);await j.wait(()=>b.evaluate(`!document.querySelector('.scene-host').hasAttribute('inert')`))}
 await j.completeInitial();await j.win();await b.evaluate(`document.querySelector('[data-arcade-continue]').click()`);await j.wait(()=>b.evaluate(`document.querySelector('.arcade-experience').dataset.presentation==='CHAPTER_RESULTS'`));await j.visiblePaper();await b.evaluate(`document.querySelector('[data-chapter-proceed]').click()`);await j.wait(()=>b.evaluate(`!!document.querySelector('.chapter-index')`));await j.layout();assert.ok(await b.evaluate(`document.querySelector('[data-chapter-id=chapter-02]').textContent.includes('Completato')`));assert.deepEqual(b.errors,[]);console.log('SUCCESS 1 storia completa fino al Capitolo II con storage totalmente negato');
}catch(error){console.error('STATE',await b.evaluate(`({scene:document.querySelector('[data-scene-id]')?.dataset.sceneId,question:document.querySelector('.quiz-counter')?.textContent,action:document.querySelector('.quiz-action')?.outerHTML,answers:document.querySelector('.quiz-answers')?.innerHTML})`));throw error}finally{await b.close()}
