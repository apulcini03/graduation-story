import { conclusions } from '../../config/conclusions.js';
import { createConclusionsModel } from './conclusions-model.js';
import { createConclusionsIntroduction } from './conclusions-introduction.js';
import { createEnvelopeScene } from './envelope-scene.js';
import { createLetterModel } from './letter-model.js';
import { mountPersonalLetter } from './personal-letter.js';
import { normalizeConclusionsCheckpoint, letterReadingAnchor, letterSourceAnchor } from './conclusions-checkpoint.js';

/** Main-story adapter. All pages, paper, typography and timelines are shared with the preview. */
export function createConclusionsStory(host, content, context) {
  const progress = context.getProgress();
  const saved = normalizeConclusionsCheckpoint(progress.chapterStates?.conclusions, progress);
  const model = createConclusionsModel();
  const root = host.closest('#app');
  const updateState = () => { if (root) root.dataset.conclusionsState=model.getSnapshot().state; };
  const common = {model,updateState,copy:conclusions.controls,development:false,next:context.next,previous:context.previous};
  let letterModel;
  let page;
  if (content.id === conclusions.introduction.id) {
    updateState();page=createConclusionsIntroduction(host,content,common);
  } else {
    model.envelope();updateState();
    letterModel=createLetterModel(() => {
      if (context.complete()) context.next(); // Unavailable Appendix leaves this same paper visible.
    }, {anchor:letterReadingAnchor(saved?.anchor),completed:saved?.checkpoint==='COMPLETED'});
    const checkpoint = state => context.letterCheckpoint({checkpoint:state,anchor:letterSourceAnchor(letterModel.getSnapshot().anchor)});
    page=createEnvelopeScene(host,content,{
      ...common,restoredLetter:['LETTER_READY','COMPLETED'].includes(saved?.checkpoint),
      onOpening:()=>checkpoint('LETTER_READY'),onClosed:()=>checkpoint('ENVELOPE_CLOSED'),
      onLetterReady:({host,returnToEnvelope,restored})=>mountPersonalLetter(host,{
        model:letterModel,onBack:returnToEnvelope,instant:restored,
        onPosition:()=>checkpoint('LETTER_READY'),
      }),
    });
  }
  const destroy=page.destroy;
  return {...page,destroy(){destroy();letterModel?.destroy();model.destroy();if(root)delete root.dataset.conclusionsState;}};
}
