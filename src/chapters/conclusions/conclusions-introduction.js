import { createConclusionsPage } from './conclusions-page.js';

export function createConclusionsIntroduction(host, content, { next, replay, reset, development, copy }) {
  const page = createConclusionsPage(host, content);
  page.element.classList.add('conclusions-introduction');
  const book = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  book.classList.add('conclusions-book'); book.setAttribute('viewBox', '0 0 100 70'); book.setAttribute('aria-hidden', 'true'); book.dataset.conclusionsReveal = '';
  book.innerHTML = '<path d="M50 58C37 48 19 46 8 50V12C22 8 37 12 50 21C63 12 78 8 92 12V50C81 46 63 48 50 58ZM50 21V58M17 22C26 20 34 24 41 28M17 32C26 30 34 34 41 38M59 28C66 24 74 20 83 22M59 38C66 34 74 30 83 32M5 56C19 51 35 55 50 64C65 55 81 51 95 56" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
  page.content.append(book);
  for (const text of content.paragraphs) {
    const paragraph = document.createElement('p'); paragraph.className = 'conclusions-paragraph narrative-text'; paragraph.textContent = text; paragraph.dataset.conclusionsReveal = ''; page.content.append(paragraph);
  }
  page.button(copy.next, next, 'next', true).classList.add('conclusions-primary');
  if (development) { page.button(copy.replay, replay, 'replay'); page.button(copy.reset, reset, 'reset'); }
  return { ...page, reveal: page.prepareReveal() };
}
