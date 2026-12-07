import { drawCollectible, spriteColors } from './arcade-sprites.js';
export function createArcadeRenderer(canvas, map, tileSize = 16) {
  const context = canvas.getContext('2d');
  if (!context) throw Error('Canvas 2D non disponibile');
  canvas.width = map[0].length * tileSize; canvas.height = map.length * tileSize;
  // Read once from the central design tokens; rules and input never enter the renderer.
  const styles = getComputedStyle(canvas);
  const color = name => styles.getPropertyValue(`--arcade-${name}`).trim();
  const colors = spriteColors(canvas);
  function draw(snapshot, visual = snapshot.position) {
    context.imageSmoothingEnabled = false;
    context.fillStyle = color('floor'); context.fillRect(0, 0, canvas.width, canvas.height);
    map.forEach((row, y) => [...row].forEach((tile, x) => {
      if (tile !== '#') return;
      const px = x * tileSize, py = y * tileSize;
      context.fillStyle = color('wall'); context.fillRect(px + 1, py + 1, tileSize - 2, tileSize - 2);
      context.fillStyle = color('edge'); context.fillRect(px + 3, py + 3, tileSize - 6, 1);
      context.fillStyle = color('floor'); context.fillRect(px + 4, py + 5, tileSize - 8, tileSize - 9);
    }));
    for (const item of snapshot.collectibles || []) drawCollectible(context,item.sprite,item.position.x*tileSize,item.position.y*tileSize,colors);
    const x = visual.x * tileSize, y = visual.y * tileSize;
    context.fillStyle = color('avatar'); context.fillRect(x + 5, y + 2, 6, 6);
    context.fillRect(x + 3, y + 8, 10, 5); context.fillRect(x + 4, y + 13, 3, 2); context.fillRect(x + 9, y + 13, 3, 2);
    context.fillStyle = color('floor'); context.fillRect(x + 6, y + 4, 1, 1); context.fillRect(x + 9, y + 4, 1, 1);
  }
  return { draw, resize(area) {
    const scale = Math.min(area.clientWidth / canvas.width, area.clientHeight / canvas.height);
    const fitted = scale >= 1 ? Math.floor(scale) : Math.max(scale, 0.1);
    canvas.style.width = `${canvas.width * fitted}px`; canvas.style.height = `${canvas.height * fitted}px`;
  } };
}
