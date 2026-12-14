/** Reading state only. It never writes storage or completes the main journey. */
export function createLetterModel(onComplete = () => {}, restored = {}) {
  let pages = [], index = 0, busy = false, completed = restored.completed === true, dead = false;
  let pendingAnchor = restored.anchor || null, restoreCompleted = completed;
  const pageAnchor = () => pages[index]?.[0] ? { block: pages[index][0].block, offset: pages[index][0].start } : null;
  const anchor = () => pendingAnchor || pageAnchor();
  return {
    getSnapshot: () => structuredClone({ pages, index, busy, completed, anchor: anchor() }),
    getPage: () => structuredClone(pages[index] || []),
    setPages(next) {
      if (dead || !next.length) return false;
      const position = anchor(), settleAtEnd = restoreCompleted || completed && pages.length > 0 && index === pages.length-1; pages = structuredClone(next); busy = false;
      let found = position ? pages.findIndex(page => page.some(f => f.block === position.block && f.start <= position.offset && (f.end > position.offset || f.start === f.end))) : 0;
      if (position && found < 0) found=pages.findIndex(page=>page.some(f=>f.block===position.block&&f.end===position.offset));
      index = settleAtEnd ? pages.length-1 : found < 0 ? Math.min(index, pages.length - 1) : found; pendingAnchor=settleAtEnd? pageAnchor() : found>=0?position:pageAnchor();restoreCompleted=false;return true;
    },
    begin(delta) {
      if (dead || busy || ![-1,1].includes(delta) || index + delta < 0 || index + delta >= pages.length) return null;
      busy = true; return index + delta;
    },
    commit(target) { if (dead || !busy || !Number.isInteger(target) || target < 0 || target >= pages.length) return false; index = target; pendingAnchor=pageAnchor();return true; },
    finish() { if (!dead) busy = false; },
    complete() {
      if (dead || busy || completed || !pages.length || index !== pages.length - 1) return false;
      completed = true; onComplete({ chapterId: 'conclusions', status: 'completed' }); return true;
    },
    reset() { if (!dead) { pages = []; index = 0; busy = false; completed = false; pendingAnchor=null;restoreCompleted=false; } },
    destroy() { dead = true; busy = false; },
  };
}
