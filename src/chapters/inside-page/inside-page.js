import template from './inside-page.html?raw';
import './inside-page.css';
import { insidePage } from '../../config/inside-page.js';

/** Pagina provvisoria: solo rendering, senza stato di navigazione o timeline. */
export function createInsidePage(container, content = insidePage) {
  const fragment = document.createElement('template');
  fragment.innerHTML = template;
  const element = fragment.content.firstElementChild;
  element.querySelectorAll('[data-inside]').forEach(node => {
    node.textContent = content[node.dataset.inside];
  });
  element.querySelector('footer p').setAttribute('aria-label', `Pagina ${content.pageNumber}`);
  container.prepend(element);
  return {
    element,
    content: element.querySelector('.inside-page__content'),
    announcement: `${content.label}. ${content.title} ${content.text}`,
    show(accessible = false) {
      element.hidden = false;
      element.toggleAttribute('inert', !accessible);
      element.setAttribute('aria-hidden', String(!accessible));
    },
    hide() {
      element.hidden = true;
      element.setAttribute('inert', '');
      element.setAttribute('aria-hidden', 'true');
    },
    destroy: () => element.remove(),
  };
}
