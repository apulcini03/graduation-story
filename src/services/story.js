import { introduction } from '../config/introduction.js';
import { createIntroductionPage } from '../chapters/introduction/introduction.js';
import { createInsidePage } from '../chapters/inside-page/inside-page.js';
import { chapters, orderedScenes } from '../config/chapters.js';
import { createNavigation } from './navigation.js';
import { createProgressService } from './progress.js';
import { mountCover } from '../chapters/cover/cover.js';
import { createSceneContainer } from '../components/scene-container/scene-container.js';
import { createResumeScreen } from '../components/resume-screen.js';

export function mountStory(root, { registry = chapters, key, contentFor, preview = false, renderers } = {}) {
  const scenes = orderedScenes(registry);
  contentFor ??= scene => introduction.find(content => content.id === scene.id);
  renderers ??= { 'inside-page':createInsidePage, introduction:createIntroductionPage };
  const progress = createProgressService({ key, scenes });
  const restored = progress.load();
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
      onReset: preview ? restart : undefined,
    });
  }
  function engine(saved) {
    navigation = createNavigation({ registry, progress, restored: saved,
      render: (scene, options) => container.render(scene, options),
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
      setup(); engine(saved); run(() => container.mount(navigation.getCurrentScene()));
    }
  }
  function restart() {
    navigation?.destroy(); container?.destroy(); coverCleanup?.();
    container = undefined; coverCleanup = undefined; progress.reset(); start();
  }
  if (restored && (preview || restored.currentScene !== 'cover')) {
    prompt = createResumeScreen(root, { onResume: () => start(restored), onRestart: restart });
  } else start();
  return () => { dead = true; navigation?.destroy(); container?.destroy(); coverCleanup?.(); prompt?.destroy(); };
}
