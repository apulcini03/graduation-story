import { createWaxSeal } from './wax-seal.js';
import { envelopeLayout } from './envelope-layout.js';

/** Graphic layers only. No state transitions, timers, event listeners or GSAP. */
export function createEnvelope(container, copy) {
  const stage = document.createElement('div'); stage.className = 'letter-stage'; stage.dataset.conclusionsReveal = '';
  stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', copy.description);
  stage.innerHTML = `<div class="envelope-shell">
    <div class="envelope-shadow" aria-hidden="true"></div>
    <div class="envelope-back" aria-hidden="true"></div>
    <svg class="envelope-front" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="envelope-fold-left" d="M0 0L91 61L0 100Z"/>
      <path class="envelope-fold-right" d="M160 0L69 61L160 100Z"/>
      <path class="envelope-fold-bottom" d="M0 100L80 47L160 100Z"/>
      <path class="envelope-crease" d="M0 0L80 54L160 0M0 100L80 47L160 100"/>
    </svg>
    <div class="envelope-flap" aria-hidden="true"><svg viewBox="0 0 160 58" preserveAspectRatio="none"><path d="M0 0H160L80 58Z"/></svg></div>
  </div>
  <div class="letter-sheet" role="region" aria-hidden="true" inert tabindex="-1"><div data-letter-content></div></div>`;
  const shell = stage.querySelector('.envelope-shell'), seal = createWaxSeal(); shell.append(seal);
  const sheet = stage.querySelector('.letter-sheet'); sheet.setAttribute('aria-label', copy.readyDescription);
  container.append(stage);
  let layout;
  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    layout = envelopeLayout(width, height);
    const g = layout;
    Object.assign(shell.style, { width: `${g.envelopeWidth}px`, height: `${g.envelopeHeight}px`, left: `${(width-g.envelopeWidth)/2}px`, top: `${g.top}px` });
    Object.assign(sheet.style, { width: `${g.sheetWidth}px`, height: `${g.sheetHeight}px`, left: `${(width-g.sheetWidth)/2}px`, top: `${(height-g.sheetHeight)/2}px` });
    stage.style.setProperty('--envelope-perspective', `${g.envelopeWidth*4}px`);
    return layout;
  }
  resize();
  return { stage, shell, sheet, seal, flap: stage.querySelector('.envelope-flap'), shadow: stage.querySelector('.envelope-shadow'), letterHost: sheet.firstElementChild, resize, geometry: () => layout };
}
