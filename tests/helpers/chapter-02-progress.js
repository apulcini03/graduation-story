import {chapters,orderedScenes} from '../../src/config/chapters.js';
import {quizConfig} from '../../src/config/chapter-01.js';
import {createQuizModel} from '../../src/chapters/chapter-01/quiz-model.js';
export function chapter02Fixture(checkpoint='INTRODUCTION'){
 const ids=orderedScenes(chapters).filter(s=>s.available).map(s=>s.id),id=checkpoint==='INTRODUCTION'?'chapter-02-01':'chapter-02-game',n=ids.indexOf(id);
 const progress={version:1,currentScene:id,completed:ids.slice(0,n),unlocked:ids.slice(0,n+1),status:'in-progress',chapterStates:{'chapter-02':{version:1,checkpoint}}};
 if(checkpoint==='COMPLETED')progress.completed.push(id);
 const quiz=createQuizModel(quizConfig);for(const q of quizConfig.questions){quiz.select(q.answers[0].id);quiz.confirm();quiz.next()}
 return {progress,quiz:quiz.serialize()};
}
