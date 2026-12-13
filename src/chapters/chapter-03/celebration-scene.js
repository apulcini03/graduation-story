import { createInsidePage } from '../inside-page/inside-page.js';
import { createAcademicEmblem } from './academic-emblem.js';
import { createCelebrationReveal } from '../../animations/celebration-reveal.js';
import './celebration-scene.css';

export function createCelebrationScene(host, content) {
  const page = createInsidePage(host, content);
  page.element.classList.add('celebration-page');
  page.element.querySelector('footer').remove();
  const heading = page.element.querySelector('h1'), text = page.element.querySelector('.inside-page__text');
  const emblem = createAcademicEmblem();
  const distinction = document.createElement('p'); distinction.className = 'celebration-distinction'; distinction.textContent = content.distinction;
  heading.after(emblem, distinction); text.classList.add('celebration-text');
  const divider = document.createElement('div'); divider.className = 'ornamental-divider celebration-divider'; divider.setAttribute('aria-hidden','true'); divider.innerHTML='<span class="ornamental-divider__diamond"></span>';
  const closing = document.createElement('p'); closing.className = 'celebration-closing'; closing.textContent = content.closing;
  page.content.append(divider, closing);
  const controls = document.createElement('div'); controls.className='scene-controls'; page.element.append(controls);
  const reveal = createCelebrationReveal(page.element, controls);
  return { ...page, controls, reveal, destroy() { reveal.destroy(); page.destroy(); } };
}
