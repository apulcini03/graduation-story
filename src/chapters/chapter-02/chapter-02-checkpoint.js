export const ARCADE_CHECKPOINT_VERSION = 1;
export const ARCADE_SCENE = 'chapter-02-game';
export const ARCADE_INTRO_SCENE = 'chapter-02-01';
export const ARCADE_CHECKPOINTS = Object.freeze(['INTRODUCTION', 'GAMEPLAY', 'VICTORY_READY', 'CHAPTER_RESULTS', 'COMPLETED']);

/** Recover narrative milestones only; never deserialize a running game. */
export function normalizeArcadeCheckpoint(value, progress) {
  if (!progress.unlocked.includes(ARCADE_INTRO_SCENE)) return null;
  if (!progress.unlocked.includes(ARCADE_SCENE)) return { version: 1, checkpoint: 'INTRODUCTION' };
  if (progress.completed.includes(ARCADE_SCENE)) return { version: 1, checkpoint: 'COMPLETED' };
  const valid = value?.version === ARCADE_CHECKPOINT_VERSION && ARCADE_CHECKPOINTS.includes(value.checkpoint);
  const checkpoint = valid && ['VICTORY_READY', 'CHAPTER_RESULTS'].includes(value.checkpoint) ? value.checkpoint : 'GAMEPLAY';
  return { version: 1, checkpoint };
}

export function canAdvanceArcadeCheckpoint(from, to) {
  const a = ARCADE_CHECKPOINTS.indexOf(from), b = ARCADE_CHECKPOINTS.indexOf(to);
  return a >= 0 && b === a + 1 && to !== 'COMPLETED';
}

export const isCompletedArcadeCheckpoint = value => ['VICTORY_READY', 'CHAPTER_RESULTS', 'COMPLETED'].includes(value);
