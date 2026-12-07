// Original 16×16 drawings shared by board and inventory. No external images.
export function drawCollectible(context, sprite, x, y, colors) {
  const rect = (color, dx, dy, w, h) => { context.fillStyle = colors[color]; context.fillRect(x+dx,y+dy,w,h); };
  if (sprite === 'azure') {
    rect('white',4,2,8,12); rect('azure',4,6,8,7); rect('blue',5,4,6,1); rect('white',6,8,4,2);
  } else if (sprite === 'coffee') {
    rect('ivory',2,12,12,2); rect('ivory',3,5,8,7); rect('ivory',11,6,3,4);
    rect('brown',4,5,6,2); rect('floor',11,7,1,2); rect('white',4,8,1,3);
  } else if (sprite === 'bag') {
    rect('gold',5,2,6,4); rect('floor',6,3,4,3); rect('pink',2,6,12,8);
    for (let row=0; row<3; row++) for(let col=0;col<5;col++) rect('rose',3+col*2+(row%2),7+row*2,1,1);
    rect('gold',3,6,2,2); rect('gold',11,6,2,2); rect('gold',11,10,1,3);
  }
}
export function spriteColors(element) {
  const styles = getComputedStyle(element);
  return Object.fromEntries(['white','azure','blue','ivory','brown','floor','gold','pink','rose'].map(name => [name,styles.getPropertyValue(`--arcade-${name}`).trim()]));
}
