import { envelopeGeometry as G } from '../../config/conclusions.js';

/** Geometry in stage coordinates; independent from DOM and current transforms. */
export function envelopeLayout(width, height) {
  if (![width, height].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('Spazio della busta non valido');
  const envelopeWidth = Math.min(width * G.width, height * G.width);
  const envelopeHeight = envelopeWidth / G.ratio;
  const margin = Math.min(12, height * .035);
  const top = height - envelopeHeight - margin;
  const sheetHeight = Math.min(height * G.sheetHeight, width * .86 / G.sheetRatio);
  const sheetWidth = sheetHeight * G.sheetRatio;
  const scale = envelopeHeight * G.insertHeight / sheetHeight;
  const center = top + envelopeHeight * .52;
  const extracted = Math.max(sheetHeight * scale / 2 + margin, center - envelopeHeight * G.extract);
  return { envelopeWidth, envelopeHeight, top, sheetWidth, sheetHeight, scale,
    initialY: center - height / 2, extractedY: extracted - height / 2, flapHeight: envelopeHeight * G.flap };
}
