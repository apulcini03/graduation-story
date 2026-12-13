/** Project-local assets only. Pure helper also works with a non-root Vite base. */
export function memoryAssetURL(path, base = import.meta.env?.BASE_URL || '/') {
  if (!path) return null;
  if (typeof path !== 'string' || /[?#\\]|(^|\/)\.\.(\/|$)/.test(path)) return null;
  const local = path.replace(/^\//, '');
  if (!local.startsWith('assets/images/chapter-03/')) return null;
  return base.replace(/\/?$/, '/') + local;
}

/** A bounded, instance-scoped cache shared by display and next-image preload. */
export function createMemoryImages({ createImage = () => new Image(), base } = {}) {
  const cache = new Map();
  let dead = false;
  return {
    load(path) {
      const url = memoryAssetURL(path, base);
      if (dead || !url) return Promise.resolve(null);
      if (cache.has(url)) return cache.get(url).promise;
      const image = createImage();
      let settle;
      const promise = new Promise(resolve => { settle = resolve; });
      const finish = valid => { image.onload = image.onerror = null; settle(!dead && valid ? image : null); };
      cache.set(url, { promise, image, cancel: () => finish(false) });
      image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
      image.onerror = () => finish(false);
      image.src = url;
      return promise;
    },
    destroy() {
      dead = true;
      for (const entry of cache.values()) entry.cancel();
      cache.clear();
    },
  };
}
