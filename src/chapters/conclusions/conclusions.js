import { conclusions, conclusionsScenes, personalLetter } from '../../config/conclusions.js';
import { createLetterModel } from './letter-model.js';
import { mountPersonalLetter } from './personal-letter.js';
import { createNavigation } from '../../services/navigation.js';
import { createSceneContainer } from '../../components/scene-container/scene-container.js';
import { createConclusionsModel } from './conclusions-model.js';
import { createConclusionsIntroduction } from './conclusions-introduction.js';
import { createEnvelopeScene } from './envelope-scene.js';

const mounted = new WeakMap();
export function mountConclusions(root, { development = false, onLetterReady, onChapterComplete, letter = personalLetter } = {}) {
  mounted.get(root)?.();
  const model = createConclusionsModel(), registry = [{ id: 'conclusions', scenes: conclusionsScenes() }];
  const letterModel = createLetterModel(onChapterComplete);
  let navigation, container, dead = false, cycle = 0;
  const updateState = () => { if (!dead) root.dataset.conclusionsState = model.getSnapshot().state; };
  async function run(action) {
    if (dead || navigation.isNavigating) return;
    const token = cycle;
    await action();
    if (!dead && token === cycle) container.update(navigation, registry[0].scenes);
  }
  function renderer(host, content, context) {
    const common = { model, development, copy: conclusions.controls, reset: restart, updateState };
    if (content.id === conclusions.introduction.id) {
      model.reset(); updateState();
      return createConclusionsIntroduction(host, content, { ...common, next: context.next, replay: () => run(() => navigation.goTo(content.id)) });
    }
    model.envelope(); updateState();
    const token = cycle;
    return createEnvelopeScene(host, content, { ...common, previous: context.previous,
      onLetterReady: event => {
        if(dead||token!==cycle)return;
        const view=mountPersonalLetter(event.host,{config:letter,model:letterModel,onBack:event.returnToEnvelope,development});
        onLetterReady?.(event);return view;
      },
    });
  }
  function start() {
    navigation = createNavigation({ registry, render: (scene, options) => container.render(scene, options) });
    container = createSceneContainer(root, {
      contentFor: scene => scene.id === conclusions.introduction.id ? conclusions.introduction : conclusions.envelope,
      renderers: { conclusions: renderer }, onNext: () => run(() => navigation.next()), onPrevious: () => run(() => navigation.previous()),
    });
    root.classList.add('conclusions-screen');
    run(() => container.mount(navigation.getCurrentScene()));
  }
  function restart() {
    if (dead) return;
    cycle++; navigation.destroy(); container.destroy(); model.reset();letterModel.reset();start();
  }
  function destroy() {
    if (dead) return;
    dead = true; cycle++; navigation.destroy(); container.destroy(); model.destroy();letterModel.destroy();
    root.classList.remove('conclusions-screen'); delete root.dataset.conclusionsState; mounted.delete(root);
  }
  start(); mounted.set(root, destroy); return destroy;
}
