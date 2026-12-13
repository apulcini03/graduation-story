import { mountConclusions } from '../chapters/conclusions/conclusions.js';

export function mountConclusionsPreview(root, options = {}) {
  return mountConclusions(root, { ...options, development: true });
}
