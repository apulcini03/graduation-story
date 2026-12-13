/** Original decorative SVG; groups stay independent for the coordinated reveal. */
export function createAcademicEmblem() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 220 200');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
  svg.classList.add('academic-emblem');
  const leaves = Array.from({ length: 8 }, (_, i) => {
    const y = 44 + i * 14, x = 56 - Math.sin(i / 7 * Math.PI) * 17;
    return `<path d="M${x} ${y}q-19-2-18-15q16 0 18 15M${x} ${y}q13-8 9-19q-14 3-9 19"/>`;
  }).join('');
  const branch = `<path d="M82 170C20 139 24 68 58 32"/>${leaves}`;
  svg.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <g data-emblem="ornaments"><circle cx="110" cy="97" r="58"/><circle cx="110" cy="97" r="52"/><path d="m110 25 3 4-3 4-3-4zM95 176l15 5 15-5M110 181v7"/></g>
    <g data-emblem="laurel"><g>${branch}</g><g transform="translate(220 0) scale(-1 1)">${branch}</g></g>
    <g data-emblem="cap"><path d="m68 89 42-19 42 19-42 19zM83 97v24q27 13 54 0V97M152 89v32M149 122h6l2 9h-10z"/></g>
  </g>`;
  return svg;
}
