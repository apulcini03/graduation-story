import test from 'node:test';import assert from 'node:assert/strict';
import {quizConfig} from '../src/config/chapter-01.js';import {createQuizModel} from '../src/chapters/chapter-01/quiz-model.js';import {createQuizProgress} from '../src/chapters/chapter-01/quiz-progress.js';
test('Cinque quesiti, nessun salto, selezione modificabile, conferma unica e feedback esatto',()=>{
 const m=createQuizModel(quizConfig);assert.equal(m.next(),false);assert.equal(m.confirm(),false);
 for(const q of quizConfig.questions){assert.equal(m.getSnapshot().question.id,q.id);m.select(q.answers[0].id);m.select(q.answers[1].id);assert.equal(m.confirm(),true);assert.equal(m.confirm(),false);assert.equal(m.select(q.answers[2].id),false);assert.equal(m.getSnapshot().feedback,q.answers[1].feedback);m.next()}
 assert.equal(m.getSnapshot().completed,true);assert.equal(m.serialize().confirmed.length,5);
});
test('Ogni risposta è accettata senza penalità',()=>{for(const q of quizConfig.questions)for(const a of q.answers){const m=createQuizModel({questions:[q],revision:1});m.select(a.id);assert.ok(m.confirm());assert.ok(m.getSnapshot().completed);assert.equal(m.getSnapshot().feedback,a.feedback)}});
test('Ripresa prima domanda non confermata, senza risposta scelta salvata',()=>{const m=createQuizModel(quizConfig);m.select('energy-b');m.confirm();m.next();m.select('sentence-b');const saved=m.serialize();assert.equal(saved.currentQuestion,'sentence');assert.ok(!JSON.stringify(saved).includes('sentence-b'));assert.equal(createQuizModel(quizConfig,saved).getSnapshot().index,1)});
test('Record corrotti e nuova configurazione non concedono completamenti arbitrari',()=>{assert.equal(createQuizModel(quizConfig,{version:99,confirmed:['energy']}).getSnapshot().index,0);const m=createQuizModel(quizConfig);m.select('energy-a');m.confirm();const changed={...quizConfig,revision:quizConfig.revision+1};assert.equal(createQuizModel(changed,m.serialize()).getSnapshot().index,0)});
test('Storage negato, reset selettivo e fallback in memoria',()=>{const p=createQuizProgress(quizConfig,'test',()=>{throw Error('denied')});const m=p.model();m.select('energy-a');m.confirm();p.save(m);assert.equal(p.model().getSnapshot().index,1);p.reset();assert.equal(p.model().getSnapshot().index,0)});
test('Quantità configurabile e ripristino del solo prefisso confermato',()=>{
 const config={revision:1,questions:quizConfig.questions.slice(0,2).map(q=>({...q,answers:q.answers.slice(0,3)}))};
 const m=createQuizModel(config);m.select(config.questions[0].answers[2].id);m.confirm();const saved=m.serialize();
 assert.equal(createQuizModel(config,saved).getSnapshot().index,1);
 assert.equal(createQuizModel(config,{...saved,confirmed:[config.questions[1].id]}).getSnapshot().index,0);
 const restored=createQuizModel(config,saved);restored.select(config.questions[1].answers[0].id);restored.confirm();assert.equal(restored.getSnapshot().completed,true);
});
test('Quota esaurita: salvataggio in memoria e reset limitato alla propria chiave',()=>{
 const removed=[];const storage={getItem:()=>null,setItem(){throw Error('quota')},removeItem:key=>removed.push(key)};
 const progress=createQuizProgress(quizConfig,'quiz-only',()=>storage);const m=progress.model();m.select('energy-c');m.confirm();progress.save(m);
 assert.equal(progress.model().getSnapshot().index,1);progress.reset();assert.deepEqual(removed,['quiz-only']);assert.equal(progress.model().getSnapshot().index,0);
});
