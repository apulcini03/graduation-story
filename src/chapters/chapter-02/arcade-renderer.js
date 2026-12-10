import {createAvatarAnimation,loadAvatar} from './arcade-avatar.js';
import { drawCollectible, spriteColors } from './arcade-sprites.js';
export function createArcadeRenderer(canvas, map, tileSize = 16, invalidate = () => {}) {
  const context = canvas.getContext('2d');
  if (!context) throw Error('Canvas 2D non disponibile');
  const width=map[0].length*tileSize,height=map.length*tileSize;
  canvas.width=width*2;canvas.height=height*2;context.setTransform(2,0,0,2,0,0);
  const animation=createAvatarAnimation(),asset=loadAvatar(invalidate);
  // Read once from the central design tokens; rules and input never enter the renderer.
  const styles = getComputedStyle(canvas);
  const color = name => styles.getPropertyValue(`--arcade-${name}`).trim();
  const colors = spriteColors(canvas);
  function draw(snapshot, visual = snapshot.position, motion, delta = 0, reduced = false) {
    context.imageSmoothingEnabled = false;
    context.fillStyle = color('floor'); context.fillRect(0, 0, width, height);
    map.forEach((row, y) => [...row].forEach((tile, x) => {
      if (tile !== '#') return;
      const px = x * tileSize, py = y * tileSize;
      context.fillStyle = color('wall'); context.fillRect(px + 1, py + 1, tileSize - 2, tileSize - 2);
      context.fillStyle = color('edge'); context.fillRect(px + 3, py + 3, tileSize - 6, 1);
      context.fillStyle = color('floor'); context.fillRect(px + 4, py + 5, tileSize - 8, tileSize - 9);
    }));
    for (const item of snapshot.collectibles || []) {
      const px=item.position.x*tileSize,py=item.position.y*tileSize;
      drawCollectible(context,item.sprite,px,py,colors);
      if (!item.initial) {
        // Static objective marker inside the tile; no sprite or hitbox changes.
        context.fillStyle=colors.gold;
        context.fillRect(px,py,tileSize,1);context.fillRect(px,py+tileSize-1,tileSize,1);
        context.fillRect(px,py,1,tileSize);context.fillRect(px+tileSize-1,py,1,tileSize);
      }
    }
    const frame=animation.update(snapshot,motion,delta,reduced);
    canvas.dataset.avatar=JSON.stringify({...frame,status:asset.status});
    const x = visual.x * tileSize, y = visual.y * tileSize;
    if(asset.status==='ready'){context.drawImage(asset.image,frame.x,frame.y,frame.width,frame.height,x,y,tileSize,tileSize);return;}
    context.fillStyle = color('avatar'); context.fillRect(x + 5, y + 2, 6, 6);
    context.fillRect(x + 3, y + 8, 10, 5); context.fillRect(x + 4, y + 13, 3, 2); context.fillRect(x + 9, y + 13, 3, 2);
    context.fillStyle = color('floor'); context.fillRect(x + 6, y + 4, 1, 1); context.fillRect(x + 9, y + 4, 1, 1);
  }
  return { draw, reset:()=>animation.reset(), destroy:()=>asset.destroy(), resize(area) {
    const scale = Math.min(area.clientWidth / width, area.clientHeight / height);
    const fitted = scale >= 1 ? Math.floor(scale) : Math.max(scale, 0.1);
    canvas.style.width = `${width * fitted}px`; canvas.style.height = `${height * fitted}px`;
  } };
}
