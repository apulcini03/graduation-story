import { validateLetter } from '../../config/conclusions.js';

export function letterBlocks(config) {
  validateLetter(config);
  const blocks = config.greeting ? [{ id: 'greeting', type: 'greeting', text: config.greeting }] : [];
  return [...blocks, ...config.paragraphs.map((text, index) => ({ id: `paragraph-${index}`, type: 'paragraph', text }))];
}

/** No HTML is accepted. Offsets always refer to the unmodified source string. */
export function renderLetterFragments(container, fragments, blocks) {
  const nodes = fragments.map(fragment => {
    const block = blocks[fragment.block], p = document.createElement('p');
    p.className = `letter-block letter-${block.type}`;
    p.textContent = block.text.slice(fragment.start, fragment.end);
    Object.assign(p.dataset, { block: String(fragment.block), start: String(fragment.start), end: String(fragment.end) });
    return p;
  });
  container.replaceChildren(...nodes);
}
