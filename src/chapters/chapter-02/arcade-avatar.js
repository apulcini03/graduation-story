// Presentation only: the movement coordinator remains the authority for position.
export const avatarConfig = Object.freeze({
  src: '/assets/images/arcade/avatar-laurea-32.png',
  size: 32, columns: 3, rows: 4, frameDuration: 125,
  sequence: Object.freeze([1, 0, 1, 2]),
  directions: Object.freeze({ DOWN: 0, LEFT: 1, RIGHT: 2, UP: 3 }),
});

export function validAvatarSheet(image) {
  return image.naturalWidth === avatarConfig.size * avatarConfig.columns
    && image.naturalHeight === avatarConfig.size * avatarConfig.rows;
}

export function avatarFrame(direction = 'DOWN', column = 1) {
  const size = avatarConfig.size;
  return { x: column * size, y: (avatarConfig.directions[direction] ?? 0) * size, width: size, height: size };
}

export function createAvatarAnimation() {
  let facing = 'DOWN', elapsed = 0, wasMoving = false;
  return {
    update(snapshot, motion, delta = 0, reduced = false) {
      if (snapshot.moves === 0 && !motion?.moving) {
        facing = 'DOWN'; elapsed = 0; wasMoving = false;
      } else if (motion?.current || snapshot.direction) {
        facing = motion?.current || snapshot.direction;
      }
      const moving = !!motion?.moving && !motion.paused && !motion.pickup;
      if (!motion?.paused) {
        if (!moving) elapsed = 0;
        else if (wasMoving) elapsed += Math.max(0, delta);
        wasMoving = moving;
      }
      // Small tolerance keeps exact frame boundaries stable across refresh rates.
      const phase = Math.floor((elapsed + 1e-8) / avatarConfig.frameDuration);
      const column = reduced || (!moving && !motion?.paused) ? 1
        : avatarConfig.sequence[phase % avatarConfig.sequence.length];
      return { direction: facing, column, ...avatarFrame(facing, column) };
    },
    reset() { facing = 'DOWN'; elapsed = 0; wasMoving = false; },
  };
}

export function loadAvatar(onReady, { imageFactory = () => new Image() } = {}) {
  const image = imageFactory();
  let dead = false, status = 'loading';
  image.onload = () => {
    if (dead) return;
    status = validAvatarSheet(image) ? 'ready' : 'invalid';
    onReady();
  };
  image.onerror = () => {
    if (dead) return;
    status = 'error'; onReady();
  };
  image.src = (import.meta.env?.BASE_URL || '/') + avatarConfig.src.replace(/^\//, '');
  return {
    image,
    get status() { return status; },
    destroy() { dead = true; image.onload = image.onerror = null; },
  };
}
