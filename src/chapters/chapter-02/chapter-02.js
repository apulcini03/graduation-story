import { createIntroductionPage } from '../introduction/introduction.js';
import { chapter02Introduction } from '../../config/chapter-02.js';
import { createArcadeExperience } from './arcade-experience.js';
import './chapter-02.css';

export function createArcadeIntroduction(host) {
  const page = createIntroductionPage(host, chapter02Introduction);
  page.element.classList.add('chapter-02-introduction');
  return page;
}

export function createArcadeChapter(host, content, context) {
  const saved = context.getProgress().chapterStates?.['chapter-02']?.checkpoint || 'GAMEPLAY';
  return createArcadeExperience(host, {
    deferStart: true, checkpoint: saved, consult: context.options?.consult,
    onCheckpoint: checkpoint => context.checkpoint(checkpoint),
    onBack: context.previous,
    getChapters: context.getChapters,
    onSelectChapter: (id, options) => context.goTo(id, options),
    onChapterComplete: () => {if(context.complete())context.next();return false;},
  });
}
