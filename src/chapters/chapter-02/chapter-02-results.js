import { createInsidePage } from '../inside-page/inside-page.js';
import { chapter02Results } from '../../config/chapter-02.js';
import './chapter-02-results.css';

/** Static academic rendering; navigation and animation belong to the presenter. */
export function createChapter02Results(host, content = chapter02Results) {
  const page = createInsidePage(host, { ...content, pageNumber: '' });
  const { element, content: body } = page;
  element.classList.add('chapter-02-results');
  element.querySelector('footer').remove();
  body.style.opacity = '1';
  body.style.visibility = 'visible';
  const title = body.querySelector('h1');
  title.id = 'chapter-02-results-title';
  title.tabIndex = -1;
  element.setAttribute('aria-labelledby', title.id);
  const subtitle = document.createElement('p');
  subtitle.className = 'chapter-02-results__subtitle';
  subtitle.textContent = content.subtitle;
  title.after(subtitle);
  const emblem = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  emblem.classList.add('chapter-02-results__emblem');
  emblem.setAttribute('viewBox', '0 0 80 64');
  emblem.setAttribute('aria-hidden', 'true');
  // Original diploma and laurel: academic ornament, independent of arcade sprites.
  emblem.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16h36v29H22zM28 24h24M28 30h18M29 36h11M16 49C4 40 6 22 17 13M64 49c12-9 10-27-1-36M12 37l-6-4m6-4-4-7m8 0-1-8M68 37l6-4m-6-4 4-7m-8 0 1-8"/><circle cx="51" cy="41" r="7"/><path d="m47 47-2 10 6-3 6 3-2-10"/></g>';
  const outcome = document.createElement('p');
  outcome.className = 'chapter-02-results__outcome';
  outcome.textContent = content.outcome;
  const text = body.querySelector('.inside-page__text');
  text.before(emblem, outcome);
  const summary = document.createElement('dl');
  summary.className = 'chapter-02-results__summary';
  for (const [label, value] of content.summary) {
    const row = document.createElement('div');
    const term = document.createElement('dt'), description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    summary.append(row);
  }
  const closing = document.createElement('p');
  closing.className = 'chapter-02-results__closing';
  closing.textContent = content.closing;
  const proceed = document.createElement('button');
  proceed.type = 'button';
  proceed.className = 'button button--primary';
  proceed.dataset.chapterProceed = '';
  proceed.textContent = content.proceed;
  proceed.disabled = true;
  const feedback = document.createElement('p');
  feedback.className = 'chapter-02-results__feedback';
  feedback.dataset.chapterFeedback = '';
  feedback.setAttribute('role', 'status');
  const controls = document.createElement('div');
  controls.className = 'chapter-02-results__controls';
  controls.append(proceed);
  body.append(summary, closing, controls, feedback);
  return { ...page, title, proceed, feedback, controls,
    targets: [...body.children],
    reset() { page.hide(); proceed.disabled = true; feedback.textContent = ''; },
  };
}
