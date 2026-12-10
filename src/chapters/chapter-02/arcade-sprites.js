// Original, opaque pixel clusters on a transparent 32×32 grid. No image assets.
export const collectibleSpriteSize = 32;
export const spritePalette = Object.freeze({
  K: 'ink', W: 'white', A: 'azure', B: 'blue', L: 'azure-light', S: 'azure-shadow',
  I: 'ivory', H: 'cream-shadow', C: 'brown', D: 'coffee-dark',
  P: 'pink', R: 'rose', Q: 'pink-light', T: 'pink-shadow',
  G: 'gold', J: 'gold-shadow', N: 'cap', E: 'cap-light',
});

function pixels(paint) {
  const grid = Array.from({ length: collectibleSpriteSize }, () => Array(collectibleSpriteSize).fill('.'));
  const rect = (color, x, y, width, height) => {
    for (let row = y; row < y + height; row++) for (let col = x; col < x + width; col++) grid[row][col] = color;
  };
  const line = (color, x, y, endX, endY) => {
    const dx = Math.abs(endX - x), dy = -Math.abs(endY - y), sx = x < endX ? 1 : -1, sy = y < endY ? 1 : -1;
    let error = dx + dy;
    for (;;) {
      grid[y][x] = color;
      if (x === endX && y === endY) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  };
  paint(rect, line);
  return Object.freeze(grid.map(row => row.join('')));
}

export const collectibleSprites = Object.freeze({
  azure: pixels(rect => {
    // Horizontal 28×16 pack, centered in the native 32×32 tile (ratio 1.75).
    rect('K', 2, 8, 28, 16);
    rect('B', 3, 9, 25, 11);
    rect('L', 3, 8, 25, 1); // Lid bevel and folded right side.
    rect('S', 28, 9, 1, 14);
    rect('S', 4, 23, 25, 1);
    // Stepped curves frame the lettering without smoothing or gradients.
    rect('A', 3, 9, 3, 1); rect('A', 3, 10, 2, 2);
    rect('A', 3, 12, 1, 1); rect('A', 3, 13, 2, 1);
    rect('A', 3, 14, 6, 1); rect('L', 4, 14, 2, 1);
    rect('A', 3, 15, 2, 2); rect('A', 3, 17, 1, 2);
    rect('A', 25, 9, 3, 2); rect('A', 26, 11, 2, 2);
    rect('A', 25, 13, 3, 2); rect('L', 26, 14, 2, 1);
    rect('A', 25, 15, 2, 2); rect('A', 26, 17, 2, 2);
    rect('A', 3, 19, 25, 1); rect('L', 4, 19, 6, 1);
    // Hand-pixelled 3×4 lettering; the two 19px words share the same center.
    const letters = {
      T: ['111','010','010','010'], E: ['111','100','110','111'],
      R: ['110','101','110','101'], A: ['010','101','111','101'],
      Z: ['111','001','010','111'], U: ['101','101','101','111'],
    };
    for (const [word, top, color] of [['TEREA',10,'W'],['AZURE',15,'L']]) {
      [...word].forEach((letter, index) => letters[letter].forEach((row, y) => {
        [...row].forEach((pixel, x) => { if (pixel === '1') rect(color, 6 + index * 4 + x, top + y, 1, 1); });
      }));
    }
    rect('W', 3, 20, 25, 3); // Lower health-warning band, with microtext marks.
    for (const [x, width] of [[5,6],[12,4],[17,4],[22,4]]) rect('K', x, 21, width, 1);
  }),
  coffee: pixels((rect, line) => {
    // Static steam, open handle and stepped ellipse of the saucer.
    line('H', 12, 3, 11, 5); line('I', 11, 5, 13, 7);
    line('H', 18, 4, 17, 6); rect('I', 18, 7, 1, 1);
    rect('K', 22, 12, 7, 9); rect('I', 23, 13, 5, 7);
    rect('H', 26, 14, 2, 5); rect('.', 24, 15, 3, 3);
    rect('K', 7, 23, 18, 1); rect('K', 4, 24, 24, 4);
    rect('H', 6, 25, 20, 3); rect('I', 5, 24, 22, 2);
    rect('W', 7, 24, 18, 1); rect('K', 7, 28, 18, 1);
    rect('K', 6, 11, 18, 11); rect('K', 8, 22, 14, 2);
    rect('I', 7, 13, 16, 8); rect('I', 9, 21, 12, 2);
    rect('H', 21, 14, 2, 7); rect('H', 18, 21, 3, 2);
    rect('W', 8, 15, 2, 5); rect('I', 10, 23, 10, 1);
    rect('H', 7, 10, 16, 1); rect('I', 7, 11, 16, 3);
    rect('D', 8, 12, 14, 2); rect('C', 9, 12, 12, 1);
    rect('H', 10, 12, 3, 1);
  }),
  bag: pixels((rect, line) => {
    // Two offset handles, cannage-style diamond quilting and gold hardware.
    rect('K', 11, 4, 12, 11); rect('.', 13, 6, 8, 9);
    rect('T', 12, 5, 10, 1); rect('T', 12, 6, 1, 8); rect('R', 21, 6, 1, 8);
    rect('K', 8, 6, 13, 10); rect('.', 10, 8, 9, 8);
    rect('P', 9, 7, 11, 1); rect('Q', 10, 7, 7, 1);
    rect('P', 9, 8, 1, 7); rect('T', 19, 8, 1, 7);
    rect('K', 5, 13, 22, 15); rect('K', 7, 12, 18, 1); rect('K', 7, 28, 18, 1);
    rect('T', 6, 14, 20, 13); rect('P', 7, 14, 17, 12);
    for (let y = 16; y <= 25; y++) for (let x = 8; x <= 23; x++) {
      if ((x + y) % 8 === 0 || (x - y + 32) % 8 === 0) rect('T', x, y, 1, 1);
      else if ((x + y) % 8 === 1 && (x - y + 32) % 8 === 1) rect('Q', x, y, 1, 1);
    }
    rect('Q', 7, 14, 17, 1); rect('R', 7, 26, 18, 1);
    rect('J', 8, 12, 3, 3); rect('G', 9, 12, 2, 2);
    rect('J', 20, 12, 3, 3); rect('G', 20, 12, 2, 2);
    line('J', 23, 15, 25, 18); rect('G', 24, 17, 2, 2);
    rect('J', 24, 20, 2, 4); rect('G', 24, 20, 1, 3); rect('G', 22, 20, 1, 2);
  }),
  // Graphic resource only: the model still excludes this non-initial collectible.
  cap: pixels((rect, line) => {
    rect('E', 9, 16, 15, 7); rect('N', 10, 17, 13, 6);
    rect('K', 12, 23, 9, 1); rect('E', 14, 23, 5, 1);
    for (let y = 4; y <= 18; y++) {
      const half = Math.floor(13 * (7 - Math.abs(y - 11)) / 7);
      rect('E', 16 - half, y, half * 2 + 1, 1);
      if (half > 1) rect(y < 11 ? 'K' : 'N', 17 - half, y, half * 2 - 1, 1);
    }
    line('K', 4, 12, 16, 18); line('K', 16, 18, 28, 12);
    rect('G', 16, 10, 2, 1); line('J', 18, 11, 26, 13);
    line('G', 18, 10, 27, 13); rect('J', 27, 13, 1, 10);
    rect('G', 26, 14, 1, 10); rect('J', 25, 23, 4, 4);
    rect('G', 25, 23, 1, 4); rect('G', 27, 23, 1, 4);
  }),
});

// A single drawing path at any destination size; board uses 16 logical units,
// inventory and pickup use native 32 px. No rules or state live here.
export function drawCollectible(context, sprite, x, y, colors, size = 16) {
  const rows = collectibleSprites[sprite];
  if (!rows) return;
  context.imageSmoothingEnabled = false; context.save();
  context.translate(x, y); context.scale(size / collectibleSpriteSize, size / collectibleSpriteSize);
  rows.forEach((row, py) => {
    for (let px = 0; px < row.length;) {
      const code = row[px]; let end = px + 1;
      while (row[end] === code) end++;
      if (code !== '.') { context.fillStyle = colors[spritePalette[code]]; context.fillRect(px, py, end - px, 1); }
      px = end;
    }
  });
  context.restore();
}
export function spriteColors(element) {
  const styles = getComputedStyle(element);
  return Object.fromEntries([...new Set(Object.values(spritePalette))].map(name => [name, styles.getPropertyValue(`--arcade-${name}`).trim()]));
}
