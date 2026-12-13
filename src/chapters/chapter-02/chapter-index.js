import { createInsidePage } from '../inside-page/inside-page.js';
import { chapterIndexContent as copy } from '../../config/chapter-02.js';
import './chapter-02.css';

/** Only implemented, unlocked chapters; every selection goes through the navigation engine. */
export function createChapterIndex(host, chapters, onSelect) {
  const page = createInsidePage(host, { label: copy.label, title: copy.title, text: copy.next, pageNumber: '' });
  page.element.classList.add('chapter-index', 'chapter-02-results');
  page.element.querySelector('footer').remove();
  const heading = page.element.querySelector('h1'); heading.id = 'chapter-index-title'; heading.tabIndex = -1;
  page.element.setAttribute('aria-labelledby', heading.id);
  const list = document.createElement('ol'), events = new AbortController();
  for (const chapter of chapters.filter(item => item.available && item.unlocked && copy.titles[item.id])) {
    const row = document.createElement('li'), button = document.createElement('button');
    button.type = 'button'; button.className = 'button button--text'; button.dataset.chapterId = chapter.id;
    const title = document.createElement('span'), status = document.createElement('span');
    title.textContent = copy.titles[chapter.id]; status.textContent = chapter.completed ? (chapter.id === 'introduction' ? copy.introductionCompleted : copy.completed) : copy.available;
    button.append(title, status); row.append(button); list.append(row);
    button.addEventListener('click', () => onSelect(chapter.id === 'introduction' ? 'introduction-01' : chapter.id === 'chapter-01' ? 'chapter-01-01' : chapter.id === 'chapter-03' ? 'chapter-03-01' : 'chapter-02-game', { consult: true }), { signal: events.signal });
  }
  page.element.querySelector('h1').after(list);
  page.content.style.opacity = '1'; page.content.style.visibility = 'visible'; page.show(true);
  return { ...page, heading, destroy() { events.abort(); page.destroy(); } };
}
