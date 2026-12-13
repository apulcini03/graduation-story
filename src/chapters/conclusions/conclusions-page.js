import { createInsidePage } from '../inside-page/inside-page.js';
import { createConclusionsReveal } from '../../animations/conclusions-reveal.js';
import './conclusions.css';

export function createConclusionsPage(host, content) {
  const page = createInsidePage(host, { ...content, text: '', pageNumber: '' });
  page.show(true); // The scene host remains inert while page-transition prepares/reveals it.
  page.element.classList.add('conclusions-page');
  page.element.querySelector('footer').remove();
  page.content.querySelector('.inside-page__text').remove();
  for (const node of page.content.children) node.dataset.conclusionsReveal = '';
  const controls = document.createElement('div'); controls.className = 'conclusions-controls'; controls.dataset.conclusionsReveal = '';
  page.element.append(controls);
  const events = new AbortController();
  function button(label, action, id, primary = false, parent = controls) {
    const node = document.createElement('button'); node.type = 'button'; node.textContent = label;
    node.className = `button ${primary ? 'button--primary' : 'button--text'}`; node.dataset.conclusionsAction = id;
    node.addEventListener('click', () => { if (!page.element.closest('[inert]')) action(); }, { signal: events.signal });
    parent.append(node); return node;
  }
  // Create the reveal after the caller has inserted its graphic/text groups.
  let reveal;
  return {
    ...page, controls, button, ownsControls: true,
    prepareReveal() { reveal = createConclusionsReveal(page.element); return reveal; },
    destroy() { events.abort(); reveal?.destroy(); page.destroy(); },
  };
}
