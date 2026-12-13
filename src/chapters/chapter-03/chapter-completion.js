/** Narrative completion is independent of timelines and never writes storage. */
export function createChapterCompletion(onComplete = () => {}) {
  let emitted = false, dead = false;
  return {
    complete(eligible) {
      if (dead || emitted || !eligible) return false;
      emitted = true;
      onComplete({ chapterId: 'chapter-03', status: 'completed' });
      return true;
    },
    reset() { if (!dead) emitted = false; },
    destroy() { dead = true; },
  };
}
