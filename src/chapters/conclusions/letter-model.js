/** Reading state only. It never writes storage or completes the main journey. */
export function createLetterModel(onComplete = () => {}) {
  let pages = [], index = 0, busy = false, completed = false, dead = false;
  const anchor = () => pages[index]?.[0] ? { block: pages[index][0].block, offset: pages[index][0].start } : null;
  return {
    getSnapshot: () => structuredClone({ pages, index, busy, completed, anchor: anchor() }),
    getPage: () => structuredClone(pages[index] || []),
    setPages(next) {
      if (dead || !next.length) return false;
      const position = anchor(); pages = structuredClone(next); busy = false;
      const found = position ? pages.findIndex(page => page.some(f => f.block === position.block && f.start <= position.offset && (f.end > position.offset || f.start === f.end))) : 0;
      index = found < 0 ? Math.min(index, pages.length - 1) : found; return true;
    },
    begin(delta) {
      if (dead || busy || ![-1,1].includes(delta) || index + delta < 0 || index + delta >= pages.length) return null;
      busy = true; return index + delta;
    },
    commit(target) { if (dead || !busy || !Number.isInteger(target) || target < 0 || target >= pages.length) return false; index = target; return true; },
    finish() { if (!dead) busy = false; },
    complete() {
      if (dead || busy || completed || !pages.length || index !== pages.length - 1) return false;
      completed = true; onComplete({ chapterId: 'conclusions', status: 'completed' }); return true;
    },
    reset() { if (!dead) { pages = []; index = 0; busy = false; completed = false; } },
    destroy() { dead = true; busy = false; },
  };
}
