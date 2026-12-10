import {createVictoryOverlay} from '../victory-overlay/victory-overlay.js';
import './arcade-outcome.css';
// Temporary presentation hook. A future cinematic sequence can replace showVictory.
export function createArcadeOutcome(screen, feedback, content, announce, onBusy) {
  const notice = document.createElement('span'); notice.className='arcade-objective';notice.setAttribute('aria-hidden','true');feedback.append(notice);
  const victory=createVictoryOverlay(screen,{announce,onBusy});victory.element.classList.add('arcade-outcome');
  return {
    showUnlocked() { notice.textContent=content.unlockedTitle+'\n'+content.unlockedText;announce(content.unlockedTitle+' '+content.unlockedText); },
    showVictory(snapshot) {
      notice.textContent='';victory.show(snapshot);
    },
    reset() { victory.reset();notice.textContent=''; },
    destroy() { victory.destroy();notice.remove(); },
  };
}
