import { createVictoryOverlay } from '../victory-overlay/victory-overlay.js';
import { createChapter02Results } from '../../chapters/chapter-02/chapter-02-results.js';
import { createArcadePresentation } from '../../chapters/chapter-02/arcade-presentation.js';
import { createArcadeReturnAnimation } from '../../animations/arcade-return-animation.js';
import { chapter02Results, chapterIndexContent } from '../../config/chapter-02.js';
import './arcade-outcome.css';

export function createArcadeOutcome(screen, feedback, content, announce, onBusy, {
  host, consoleElement, resetControl, isCompleted, onChapterComplete = () => {}, onCheckpoint = () => {}, onShowIndex,
}) {
  const state = createArcadePresentation(isCompleted);
  const events = new AbortController();
  let transition, generation = 0, dead = false;
  const notice = document.createElement('span');
  notice.className = 'arcade-objective';
  notice.setAttribute('aria-hidden', 'true');
  feedback.append(notice);
  const actions = document.createElement('div');
  actions.className = 'arcade-outcome-actions';
  const pause = consoleElement.querySelector('[data-arcade-pause]');
  pause.replaceWith(actions);
  const continueButton = document.createElement('button');
  continueButton.type = 'button';
  continueButton.className = 'button button--primary arcade-continue';
  continueButton.dataset.arcadeContinue = '';
  continueButton.textContent = chapter02Results.continue;
  continueButton.hidden = true;
  actions.append(pause, continueButton);
  const results = createChapter02Results(host);
  const indexControl = onShowIndex ? document.createElement('button') : null;
  if (indexControl) {
    indexControl.type = 'button'; indexControl.className = 'button button--secondary'; indexControl.textContent = chapterIndexContent.index; indexControl.hidden = true;
    indexControl.addEventListener('click', () => { if (!indexControl.hidden && isCompleted()) onShowIndex(); }, { signal: events.signal }); results.controls.append(indexControl);
  }
  const sync = () => { host.dataset.presentation = state.getState(); };
  function focus(node) {
    if (document.hasFocus() && !document.hidden) node.focus({ preventScroll: true });
  }
  const victory = createVictoryOverlay(screen, { announce, onBusy(busy) {
    onBusy(busy);
    if (!busy && state.ready()) {
      sync();
      continueButton.hidden = false;
      continueButton.disabled = false;
      focus(continueButton);
    }
  } });
  victory.element.classList.add('arcade-outcome');
  sync();
  continueButton.addEventListener('click', () => {
    if (dead || !state.returnToThesis()) return;
    sync();
    const token = ++generation;
    continueButton.disabled = true;
    resetControl.disabled = true;
    if (consoleElement.contains(document.activeElement)) document.activeElement.blur();
    consoleElement.setAttribute('inert', '');
    consoleElement.setAttribute('aria-hidden', 'true');
    transition = createArcadeReturnAnimation({
      consoleElement, results,
      // Move the preview control while the paper is still invisible: no button shift.
      onSwap() { results.controls.append(resetControl); },
      phase: value => { if (!dead && token === generation) host.dataset.returnPhase = value; },
      onDone() {
        if (dead || token !== generation || !state.results()) return;
        sync();
        onCheckpoint('CHAPTER_RESULTS');
        results.show(true);
        results.proceed.disabled = false;
        resetControl.disabled = false;
        focus(results.title);
        results.feedback.textContent = chapter02Results.announcement;
      },
    });
  }, { signal: events.signal });
  results.proceed.addEventListener('click', () => {
    if (dead || !state.completeChapter()) return;
    results.proceed.disabled = true;
    onChapterComplete({ chapterId: 'chapter-02', status: 'completed' });
  }, { signal: events.signal });
  function reset() {
    generation++;
    transition?.destroy();
    transition = undefined;
    state.reset();
    sync();
    delete host.dataset.returnPhase;
    victory.reset();
    notice.textContent = '';
    results.reset();
    results.proceed.hidden = false;
    if (indexControl) indexControl.hidden = true;
    consoleElement.append(resetControl);
    consoleElement.hidden = false;
    consoleElement.removeAttribute('inert');
    consoleElement.removeAttribute('aria-hidden');
    consoleElement.style.opacity = '';
    continueButton.hidden = true;
    continueButton.disabled = true;
  }
  return {
    showUnlocked() { notice.textContent = content.unlockedTitle + '\n' + content.unlockedText; announce(content.unlockedTitle + ' ' + content.unlockedText); },
    showVictory(snapshot) {
      if (dead || !state.victory()) return;
      sync();
      notice.textContent = '';
      victory.show(snapshot);
    },
    restore(snapshot, checkpoint) {
      if (dead || !state.restore(checkpoint)) return false;
      sync();
      if (checkpoint === 'VICTORY_READY') {
        victory.show(snapshot, { instant: true });
        continueButton.hidden = false; continueButton.disabled = false; focus(continueButton);
      } else {
        consoleElement.hidden = true; consoleElement.setAttribute('inert', ''); consoleElement.setAttribute('aria-hidden', 'true');
        results.show(true); results.controls.append(resetControl); resetControl.disabled = false;
        results.proceed.disabled = checkpoint === 'COMPLETED';
        results.proceed.hidden = checkpoint === 'COMPLETED';
        if (indexControl) indexControl.hidden = checkpoint !== 'COMPLETED';
        results.feedback.textContent = checkpoint === 'COMPLETED' ? chapter02Results.previewComplete : chapter02Results.announcement;
        focus(results.title);
      }
      return true;
    },
    reset,
    destroy() {
      if (dead) return;
      reset();
      dead = true;
      events.abort();
      state.destroy();
      victory.destroy();
      results.destroy();
      actions.replaceWith(pause);
      notice.remove();
    },
  };
}
