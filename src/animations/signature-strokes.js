// Medial axis dell'inchiostro rasterizzato, non contorni né ordine autentico dei glifi.
export function estimateStrokes(bitmap, width, height) {
  if (bitmap.length !== width * height || width < 3 || height < 3) throw new RangeError('Raster firma non valido');
  const ink = new Uint8Array(bitmap);
  const pixels = [];
  for (let i = width + 1; i < ink.length - width - 1; i += 1) if (ink[i]) pixels.push(i);

  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass += 1) {
      const remove = [];
      for (const i of pixels) {
        if (!ink[i]) continue;
        const n = [ink[i-width], ink[i-width+1], ink[i+1], ink[i+width+1], ink[i+width], ink[i+width-1], ink[i-1], ink[i-width-1]];
        const count = n.reduce((sum, value) => sum + value, 0);
        if (count < 2 || count > 6) continue;
        let transitions = 0;
        for (let k = 0; k < 8; k += 1) if (!n[k] && n[(k+1)%8]) transitions += 1;
        if (transitions !== 1) continue;
        const blocked = pass === 0
          ? n[0]*n[2]*n[4] || n[2]*n[4]*n[6]
          : n[0]*n[2]*n[6] || n[0]*n[4]*n[6];
        if (!blocked) remove.push(i);
      }
      if (remove.length) changed = true;
      remove.forEach(i => { ink[i] = 0; });
    }
  }

  // Distanza dall'esterno: uno spessore conservativo copre l'inchiostro pieno.
  const distance = new Float32Array(bitmap.length);
  for (let i = 0; i < bitmap.length; i += 1) distance[i] = bitmap[i] ? width + height : 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      if (bitmap[i]) distance[i] = Math.min(distance[i], distance[i-1]+1, distance[i-width]+1, distance[i-width-1]+Math.SQRT2, distance[i-width+1]+Math.SQRT2);
    }
  }
  for (let y = height - 2; y > 0; y -= 1) {
    for (let x = width - 2; x > 0; x -= 1) {
      const i = y * width + x;
      if (bitmap[i]) distance[i] = Math.min(distance[i], distance[i+1]+1, distance[i+width]+1, distance[i+width+1]+Math.SQRT2, distance[i+width-1]+Math.SQRT2);
    }
  }

  const offsets = [-width, -width+1, 1, width+1, width, width-1, -1, -width-1];
  const graph = new Map();
  let radius = 1;
  for (const i of pixels) if (ink[i]) {
    graph.set(i, offsets.map(offset => i + offset).filter(j => ink[j]));
    radius = Math.max(radius, distance[i]);
  }
  const visited = new Set();
  const paths = [];
  const edge = (a,b) => Math.min(a,b)*ink.length+Math.max(a,b);
  function trace(start, next) {
    const path = [start];
    let previous = start;
    let current = next;
    visited.add(edge(start,next));
    while (true) {
      path.push(current);
      const neighbors = graph.get(current);
      if (neighbors.length !== 2) break;
      const following = neighbors[0] === previous ? neighbors[1] : neighbors[0];
      if (visited.has(edge(current,following))) break;
      visited.add(edge(current,following));
      previous = current;
      current = following;
    }
    paths.push(path.map(i => [i % width, Math.floor(i / width)]));
  }
  for (const [i, neighbors] of graph) {
    // Un punto deve restare un tratto non nullo anche dopo scala e arrotondamento SVG.
    if (!neighbors.length) paths.push([[i%width,Math.floor(i/width)],[i%width+0.5,Math.floor(i/width)]]);
    if (neighbors.length !== 2) for (const next of neighbors) if (!visited.has(edge(i,next))) trace(i,next);
  }
  for (const [i, neighbors] of graph) for (const next of neighbors) if (!visited.has(edge(i,next))) trace(i,next);

  // Ordine stimato: avanzamento prevalente verso destra, vicinanza fra tratti,
  // senza separare il testo in lettere o assumere informazioni del font assenti.
  const ordered = [];
  let last;
  while (paths.length) {
    let choice = 0;
    let reverse = false;
    let best = Infinity;
    for (let i = 0; i < paths.length; i += 1) {
      for (const flip of [false,true]) {
        const point = flip ? paths[i][paths[i].length-1] : paths[i][0];
        const cost = last
          ? Math.hypot(point[0]-last[0],point[1]-last[1]) + Math.max(0,last[0]-point[0])*.65
          : point[0];
        if (cost < best) { best = cost; choice = i; reverse = flip; }
      }
    }
    const path = paths.splice(choice,1)[0];
    if (reverse) path.reverse();
    const previous = ordered[ordered.length-1];
    if (previous && last && Math.hypot(path[0][0]-last[0],path[0][1]-last[1]) <= 1.5) previous.push(...path);
    else ordered.push(path);
    last = path[path.length-1];
  }
  return { paths: ordered, strokeWidth: radius*2+2 };
}
