import { createArcadeExperience } from '../../chapters/chapter-02/arcade-experience.js';
const mounted = new WeakMap();
export function mountArcadePreview(root, options = {}) {
  mounted.get(root)?.(); root.replaceChildren();
  const chapter = createArcadeExperience(root, { ...options, development: true });
  let dead = false;
  const dispose = () => {
    if (dead) return;
    dead = true; chapter.destroy();
    if (mounted.get(root) === dispose) mounted.delete(root);
  };
  mounted.set(root, dispose); return dispose;
}
