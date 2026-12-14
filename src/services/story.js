import {createEnding} from '../chapters/conclusions/ending.js';
import { createConclusionsStory } from '../chapters/conclusions/conclusions-story.js';
import { conclusions } from '../config/conclusions.js';
import {createChapter03Story} from '../chapters/chapter-03/chapter-03-story.js';
import {chapter03Contents} from '../chapters/chapter-03/chapter-03-experience.js';
import {createMemoryImages} from '../chapters/chapter-03/memory-images.js';
import {quizConfig} from '../config/chapter-01.js';
import {createQuizProgress} from '../chapters/chapter-01/quiz-progress.js';
import {createQuizPage} from '../chapters/chapter-01/quiz.js';
import {createExamIntroduction,createExamResult} from '../chapters/chapter-01/chapter-01.js';
import {PROGRESS_KEY} from './progress.js';
import { introduction } from '../config/introduction.js';
import { createIntroductionPage } from '../chapters/introduction/introduction.js';
import { createInsidePage } from '../chapters/inside-page/inside-page.js';
import { chapters, orderedScenes } from '../config/chapters.js';
import { createNavigation } from './navigation.js';
import { createProgressService } from './progress.js';
import { mountCover } from '../chapters/cover/cover.js';
import { createSceneContainer } from '../components/scene-container/scene-container.js';
import { createResumeScreen } from '../components/resume-screen.js';
import { createArcadeIntroduction, createArcadeChapter } from '../chapters/chapter-02/chapter-02.js';

const mountedStories = new WeakMap();
export function mountStory(root, { registry = chapters, key, contentFor, preview = false, renderers } = {}) {
  mountedStories.get(root)?.();
  const scenes = orderedScenes(registry);
  let memoryImages;
  const chapterThree=(host,content,context)=>{memoryImages ||= createMemoryImages();return createChapter03Story(host,content,context,memoryImages)};
  const quizProgress=createQuizProgress(quizConfig,(key || PROGRESS_KEY)+':quiz:v1');
  contentFor ??= scene => introduction.find(content => content.id === scene.id)||chapter03Contents.find(content=>content.id===scene.id)||[conclusions.introduction,conclusions.envelope].find(content=>content.id===scene.id);
  renderers ??= { 'inside-page':createInsidePage, introduction:createIntroductionPage, 'exam-introduction':createExamIntroduction,'exam-result':createExamResult, quiz:(host,content,context)=>createQuizPage(host,quizConfig,context,quizProgress), 'arcade-introduction':createArcadeIntroduction, arcade:createArcadeChapter, 'chapter-three':chapterThree, conclusions:createConclusionsStory, ending:createEnding };
  const progress = createProgressService({ key, scenes });
  let restored = progress.load();
  if (!preview && restored && (restored.status === 'complete' || restored.completed.includes('conclusions-envelope'))) {
    progress.reset();quizProgress.reset();restored=null;
  }
  if(restored && restored.unlocked.includes('chapter-01-quiz') && !quizProgress.model().getSnapshot().completed){
    const index=restored.unlocked.indexOf('chapter-01-quiz');
    const allowed = restored.unlocked.slice(0,index+1);
    restored={...restored,currentScene:allowed.includes(restored.currentScene)?restored.currentScene:'chapter-01-quiz',unlocked:allowed,completed:restored.completed.filter(id=>allowed.includes(id)&&id!=='chapter-01-quiz'),status:'in-progress'};
    delete restored.chapterStates; progress.save(restored);
  }
  let navigation, container, coverCleanup, prompt, dead = false;
  function update() { if (container && !dead) container.update(navigation, scenes); }
  const run = async action => {
    if (dead) return;
    try { await action(); } finally { update(); }
  };
  function setup(adopted) {
    container = createSceneContainer(root, { adopted, contentFor, renderers,
      onNext: () => run(() => navigation.next()), onPrevious: () => run(() => navigation.previous()),
      onComplete: id => { const result = navigation.completeScene(id); update(); return result; },
      onCheckpoint: checkpoint => navigation.setChapterCheckpoint(checkpoint),
      onLetterCheckpoint: checkpoint => navigation.setConclusionsCheckpoint(checkpoint),
      onPresentation:()=>navigation.rememberCelebration(),
      onGoTo: (id, options) => run(() => navigation.goTo(id, options)),
      getProgress: () => navigation.getSnapshot(), getChapters: () => navigation.getChapterProgress(),
      onReset: preview ? restart : undefined,
    });
  }
  function engine(saved) {
    navigation = createNavigation({ registry, progress, restored: saved,
      render: (scene, options) => {if(scene.chapterId!=='chapter-03'){memoryImages?.destroy();memoryImages=undefined}return container.render(scene, options)},
    });
  }
  function start(saved) {
    if (dead) return;
    prompt?.destroy(); prompt = undefined;
    if (!preview && (!saved || saved.currentScene === 'cover')) {
      engine();
      coverCleanup = mountCover(root, undefined, { createPage: host => createIntroductionPage(host), onOpened(page) {
        if (dead) return;
        setup(page);
        navigation.completeScene('cover');
        run(() => navigation.next({ adopt: true }));
      } });
    } else {
      setup(); engine(saved); if (['chapter-02-game','chapter-03-celebration','conclusions-envelope'].includes(saved?.currentScene) && saved.completed.includes(saved.currentScene) && navigation.canNavigateNext()) run(()=>navigation.next({restored:true,initial:true}));else if(saved?.chapterStates?.['chapter-03']?.presentation==='CELEBRATION'&&saved.currentScene!=='chapter-03-celebration')run(()=>navigation.next({restored:true,initial:true}));else run(() => container.mount(navigation.getCurrentScene()));
    }
  }
  function restart() {
    memoryImages?.destroy();memoryImages=undefined;navigation?.destroy(); container?.destroy(); coverCleanup?.();
    container = undefined; coverCleanup = undefined; progress.reset(); quizProgress.reset(); start();
  }
  if(restored?.currentScene==='story-ending')start(restored);
  else if (restored && (preview || restored.currentScene !== 'cover')) {
    prompt = createResumeScreen(root, { onResume: () => start(restored), onRestart: restart });
  } else start();
  const dispose = () => { if(dead)return;dead = true; memoryImages?.destroy();memoryImages=undefined;navigation?.destroy(); container?.destroy(); coverCleanup?.(); prompt?.destroy();mountedStories.delete(root); };
  mountedStories.set(root,dispose);return dispose;
}
