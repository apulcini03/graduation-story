import { renderLetterFragments } from './letter-content.js';

/** A clipped, inert measurement box confines reflow without hiding readable content. */
export function createLetterMeasurement(root, body, blocks) {
  const box = document.createElement('div'); box.className = 'letter-measure-box'; box.setAttribute('aria-hidden', 'true'); box.inert = true;
  const measure = document.createElement('div'); measure.className = 'letter-body letter-measure'; box.append(measure); root.append(box);
  let cache = new Map();
  return {
    prepare() { measure.style.width = getComputedStyle(body).width; cache = new Map(); },
    height(fragments) {
      const key = fragments.map(f => `${f.block}:${f.start}:${f.end}`).join('|');
      if (cache.has(key)) return cache.get(key);
      renderLetterFragments(measure, fragments, blocks);
      const height = measure.scrollHeight; cache.set(key, height); return height;
    },
    destroy() { cache.clear(); box.remove(); },
  };
}
