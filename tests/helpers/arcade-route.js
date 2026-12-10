import { neighbors, DIRECTIONS } from '../../src/chapters/chapter-02/arcade-map.js';
export const seededRandom = (seed=42) => () => { seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; };
export function routeTo(map, from, to, blocked = []) {
  const excluded=new Set(blocked.map(cell=>`${cell.x},${cell.y}`));
  const queue=[[from,[]]],seen=new Set([`${from.x},${from.y}`]);
  for(const[cell,path]of queue){
    if(cell.x===to.x&&cell.y===to.y)return path;
    for(const next of neighbors(map,cell)){
      const key=`${next.x},${next.y}`;if(seen.has(key)||excluded.has(key))continue;seen.add(key);
      const direction=Object.keys(DIRECTIONS).find(d=>cell.x+DIRECTIONS[d].x===next.x&&cell.y+DIRECTIONS[d].y===next.y);
      queue.push([next,[...path,direction]]);
    }
  }
  throw Error('Destinazione non raggiungibile');
}
