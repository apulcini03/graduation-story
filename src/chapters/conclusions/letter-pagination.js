export class LetterSpaceError extends Error {}

function boundaries(text) {
  if (typeof Intl.Segmenter === 'function') {
    return [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(text)].map(s => s.index).concat(text.length);
  }
  const result = [0]; let offset = 0;
  for (const point of text) { offset += point.length; if (/^\p{M}$/u.test(point) && result.length > 1) result[result.length-1] = offset; else result.push(offset); }
  return result;
}

/** One yielded page is one bounded unit of work. DOM measurements are injected. */
export function* paginateLetter(blocks, { measure, maxHeight, lineHeight = 0 }) {
  if (!(Number.isFinite(maxHeight) && maxHeight > 0)) throw new LetterSpaceError('Spazio insufficiente');
  let page = [];
  const fits = fragments => {
    const height = measure(fragments);
    if (!Number.isFinite(height) || height < 0) throw new LetterSpaceError('Misurazione non valida');
    return height <= maxHeight;
  };
  for (let block = 0; block < blocks.length; block++) {
    const text = blocks[block].text, whole = { block, start: 0, end: text.length };
    if (fits([...page, whole])) { page.push(whole); continue; }
    // Keep a paragraph intact when possible, but share the greeting's page with
    // the beginning of a paragraph that is itself longer than one page.
    if (fits([whole])) { if(page.length)yield page;page=[whole];continue; }
    const points = boundaries(text); let begin = 0;
    while (begin < points.length - 1) {
      let low = begin + 1, high = points.length - 1, best = begin;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (fits([...page,{ block, start: points[begin], end: points[mid] }])) { best = mid; low = mid + 1; } else high = mid - 1;
      }
      if (best === begin) {
        if(page.length){yield page;page=[];continue;}
        throw new LetterSpaceError('Nemmeno un carattere entra nello spazio disponibile');
      }
      if (best < points.length - 1) {
        const prefix = text.slice(points[begin], points[best]);
        const breaks = [...prefix.matchAll(/\s+/gu)];
        if (breaks.length) {
          const last = breaks.at(-1), end = points[begin] + last.index + last[0].length;
          const candidate = points.indexOf(end, begin + 1);
          if (candidate > begin) best = candidate;
        }
        // Move enough words to avoid a one-line tail, keeping two lines before it.
        if (lineHeight && measure([{ block, start: points[best], end: text.length }]) < lineHeight * 1.8) {
          const words = [...text.slice(points[begin], points[best]).matchAll(/\S+\s*/gu)];
          let left = 1, right = words.length - 1, cut = 0;
          while (left <= right) {
            const mid = Math.floor((left + right) / 2), offset = points[begin] + words[mid].index;
            if (measure([{ block, start: offset, end: text.length }]) >= lineHeight * 1.8) {cut = offset;left = mid + 1;}
            else right = mid - 1;
          }
          const candidate = points.indexOf(cut, begin + 1);
          if (candidate > begin && measure([{ block, start: points[begin], end: cut }]) >= lineHeight * 1.8) best = candidate;
        }
      }
      const fragment = { block, start: points[begin], end: points[best] };
      begin = best;
      page.push(fragment);
      if (begin < points.length - 1) {yield page;page=[];}
    }
  }
  if (page.length || !blocks.length) yield page;
}
