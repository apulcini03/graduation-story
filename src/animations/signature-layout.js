import { estimateStrokes } from './signature-strokes.js';

const SVG = 'http://www.w3.org/2000/svg';
let sequence = 0;
export const svgNode = (name, attributes = {}) => {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};

/** Misura le righe native senza suddividere il testo renderizzato in caratteri. */
export function measureSignature(element) {
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  const text = element.textContent;
  const node = element.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE || !box.width) throw new Error('Firma non misurabile');
  const lineHeight = parseFloat(style.lineHeight);
  const range = document.createRange();
  const rows = [];
  let offset = 0;
  for (const character of text) {
    range.setStart(node, offset);
    offset += character.length;
    range.setEnd(node, offset);
    const rect = range.getBoundingClientRect();
    if (!rect.height) continue;
    const center = rect.top + rect.height / 2;
    let row = rows.find(candidate => Math.abs(candidate.center - center) < lineHeight * .45);
    if (!row) { row = { start: offset-character.length, end: offset, center }; rows.push(row); }
    row.end = offset;
  }
  const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const lines = rows.map(row => {
    const value = text.slice(row.start, row.end).replace(/ +/g, ' ').replace(/^ +| +$/g, '');
    const start = row.start + (text.slice(row.start,row.end).match(/^ */)?.[0].length || 0);
    const end = row.end - (text.slice(row.start,row.end).match(/ *$/)?.[0].length || 0);
    range.setStart(node, start);
    range.setEnd(node, Math.max(start,end));
    const rect = range.getBoundingClientRect();
    // Un marker inline a dimensioni zero misura la baseline anche nei font fallback.
    const probe = document.createElement('span');
    Object.assign(probe.style, {
      position: 'absolute', visibility: 'hidden', whiteSpace: 'pre', font,
      lineHeight: style.lineHeight, letterSpacing: style.letterSpacing,
      fontKerning: style.fontKerning, fontFeatureSettings: style.fontFeatureSettings,
      left: '0', top: '0', pointerEvents: 'none',
    });
    const contents = document.createTextNode(value);
    const marker = document.createElement('span');
    Object.assign(marker.style, { display: 'inline-block', width: '0', height: '0' });
    probe.append(contents, marker);
    element.parentElement.append(probe);
    const probeRange = document.createRange();
    probeRange.selectNodeContents(probe);
    const top = probeRange.getBoundingClientRect().top;
    const baseline = marker.getBoundingClientRect().top - top + rect.top - box.top;
    probe.remove();
    return { text: value, x: rect.left-box.left, y: baseline, width: rect.width, top: rect.top-box.top, height: rect.height };
  });
  return { text, box, style, font, lineHeight, lines: lines.filter(line=>line.text) };
}

function rasterStrokes(textNode, line, layout) {
  const bounds = textNode.getBBox();
  const scale = 2;
  const padding = 3;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((bounds.width+padding*2)*scale);
  canvas.height = Math.ceil((bounds.height+padding*2)*scale);
  if (!canvas.width || !canvas.height || canvas.width*canvas.height > 400000) throw new Error('Raster oltre il budget');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas non disponibile');
  context.scale(scale,scale);
  context.font = layout.font;
  context.textBaseline = 'alphabetic';
  if ('fontKerning' in context) context.fontKerning = layout.style.fontKerning;
  context.fillText(line.text, line.x-bounds.x+padding, line.y-bounds.y+padding);
  const rgba = context.getImageData(0,0,canvas.width,canvas.height).data;
  const bitmap = new Uint8Array(canvas.width*canvas.height);
  for (let i=0;i<bitmap.length;i+=1) bitmap[i] = rgba[i*4+3]>16 ? 1 : 0;
  const strokes = estimateStrokes(bitmap,canvas.width,canvas.height);
  if (!strokes.paths.length) throw new Error('Nessun tratto rilevato');
  return {
    bounds,
    paths: strokes.paths.map(points => ({
      d: points.map((point,index)=>`${index?'L':'M'}${(point[0]/scale+bounds.x-padding).toFixed(2)},${(point[1]/scale+bounds.y-padding).toFixed(2)}`).join(' '),
      width: strokes.strokeWidth/scale,
    })),
  };
}

/** pathProvider è un punto di estensione per futuri tratti personalizzati, non dati utente. */
export function createSignatureGraphic(element, { pathProvider } = {}) {
  const layout = measureSignature(element);
  if (!layout.lines.length || Math.abs(parseFloat(layout.style.letterSpacing)||0) > .01) throw new Error('Impaginazione SVG non supportata');
  const svg = svgNode('svg', { 'aria-hidden': 'true', focusable: 'false', viewBox: `0 0 ${layout.box.width} ${layout.box.height}` });
  svg.classList.add('signature-ink');
  const parent = element.parentElement.getBoundingClientRect();
  Object.assign(svg.style, { left: `${layout.box.left-parent.left}px`, top: `${layout.box.top-parent.top}px`, height: `${layout.box.height}px` });
  element.parentElement.append(svg);
  const paths = [];
  const lineBounds = [];
  try {
    for (const [index,line] of layout.lines.entries()) {
      const text = svgNode('text', { x: line.x, y: line.y, fill: layout.style.color, 'xml:space': 'preserve' });
      Object.assign(text.style, { font: layout.font, fontKerning: layout.style.fontKerning, fontFeatureSettings: layout.style.fontFeatureSettings, whiteSpace: 'pre' });
      text.textContent = line.text;
      svg.append(text);
      if (Math.abs(text.getComputedTextLength()-line.width)>1.5) throw new Error('Metriche SVG differenti dal testo nativo');
      const generated = pathProvider ? pathProvider({ line, index, layout }) : rasterStrokes(text,line,layout);
      const bounds = generated.bounds || text.getBBox();
      lineBounds.push({ x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height });
      const padding = Math.max(4,parseFloat(layout.style.fontSize)*.5);
      const id = `signature-mask-${++sequence}`;
      const defs = svgNode('defs');
      const mask = svgNode('mask', {
        id, maskUnits: 'userSpaceOnUse', maskContentUnits: 'userSpaceOnUse',
        x: bounds.x-padding, y: bounds.y-padding, width: bounds.width+padding*2, height: bounds.height+padding*2,
        'mask-type': 'luminance',
      });
      defs.append(mask);
      svg.append(defs);
      for (const stroke of generated.paths) {
        const path = svgNode('path', { d: stroke.d, fill: 'none', stroke: 'white', 'stroke-width': stroke.width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        mask.append(path);
        const length = path.getTotalLength();
        if (!Number.isFinite(length) || length<=0) throw new Error('Tratto SVG non valido');
        path.setAttribute('stroke-dasharray',`${length} ${length}`);
        path.setAttribute('stroke-dashoffset',length);
        path.style.visibility = 'hidden';
        paths.push({ node: path, length, line: index });
      }
      text.setAttribute('mask',`url(#${id})`);
    }
    if (!paths.length) throw new Error('Maschera vuota');
    return { node: svg, svg, paths, layout, lineBounds };
  } catch (error) {
    svg.remove();
    throw error;
  }
}

/** Fallback: testo HTML continuo per riga, mai elementi per singolo carattere. */
export function createNativeSignatureGraphic(element) {
  const layout=measureSignature(element);
  const container=document.createElement('div');
  container.className='signature-ink';
  container.setAttribute('aria-hidden','true');
  const parent=element.parentElement.getBoundingClientRect();
  Object.assign(container.style,{left:`${layout.box.left-parent.left}px`,top:`${layout.box.top-parent.top}px`,height:`${layout.box.height}px`});
  element.parentElement.append(container);
  const spans=layout.lines.map(line=>{
    const span=document.createElement('span');
    Object.assign(span.style,{position:'absolute',left:`${line.x}px`,top:`${line.top}px`,whiteSpace:'pre',font:layout.font,color:layout.style.color,letterSpacing:layout.style.letterSpacing,lineHeight:layout.style.lineHeight});
    span.append(document.createTextNode(line.text));
    const marker=document.createElement('i');
    Object.assign(marker.style,{display:'inline-block',width:'0',height:'0'});
    span.append(marker);container.append(span);
    const baseline=marker.getBoundingClientRect().top-container.getBoundingClientRect().top;
    span.style.top=`${line.top+line.y-baseline}px`;
    marker.remove();
    return span;
  });
  return{node:container,layout,spans};
}
