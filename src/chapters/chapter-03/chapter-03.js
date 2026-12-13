import { createInsidePage } from '../inside-page/inside-page.js';
import { experimentalResults, hasExperimentalEvidence } from '../../config/chapter-03.js';
import { createResultsReveal } from '../../animations/results-reveal.js';
import './chapter-03.css';

export function createResultsScene(host, content, evidence) {
  if (!hasExperimentalEvidence(evidence)) throw new Error('Prove non completate');
  const page = createInsidePage(host, content);
  page.element.classList.add('experimental-page'); page.element.dataset.sceneId = content.id;
  page.content.style.cssText = 'opacity:1;visibility:visible';
  const heading = page.element.querySelector('h1'); heading.style.fontFamily = 'var(--font-family-heading)';
  if (content.subtitle) {
    const subtitle = document.createElement('p'); subtitle.className = 'experimental-subtitle'; subtitle.textContent = content.subtitle; heading.after(subtitle);
    const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); symbol.setAttribute('viewBox','0 0 80 64'); symbol.setAttribute('aria-hidden','true'); symbol.classList.add('experimental-symbol');
    symbol.innerHTML = '<path d="M18 9h36v42H18zM25 19h22M25 26h22M25 33h12M54 19l10 5v30l-10-4M30 43l5 4 9-10" fill="none" stroke="currentColor" stroke-width="1.5"/>'; heading.before(symbol);
  } else {
    for (const [label, value, note] of [['Prima prova sperimentale', experimentalResults.quiz, ''], ['Seconda prova sperimentale', experimentalResults.arcade, experimentalResults.recovered]]) {
      const section = document.createElement('section'); section.className = 'experimental-proof';
      const title = document.createElement('h2'); title.textContent = label;
      const result = document.createElement('p'); result.className = 'experimental-value'; result.textContent = value;
      section.append(title,result);
      if (note) { const text = document.createElement('p'); text.textContent = note; section.append(text); }
      page.content.append(section);
    }
    page.content.querySelector('.inside-page__text').remove();
  }
  const closing = document.createElement('p'); closing.className = 'experimental-closing narrative-text'; closing.textContent = content.closing; page.content.append(closing);
  const controls = document.createElement('div'); controls.className = 'scene-controls'; page.element.append(controls);
  const reveal = createResultsReveal(page.element, controls);
  return { ...page, controls, reveal, destroy() { reveal.destroy(); page.destroy(); } };
}
