import { conclusions, personalLetter } from '../../config/conclusions.js';
import { letterBlocks } from './letter-content.js';

export const CONCLUSIONS_INTRO = conclusions.introduction.id;
export const CONCLUSIONS_LETTER = conclusions.envelope.id;
const blocks = letterBlocks(personalLetter);

/** Stable source references only. Never serialize text or responsive page numbers. */
export function normalizeLetterAnchor(value) {
  const block = blocks.find(item => item.id === value?.block);
  if (!block || !Number.isInteger(value.offset) || value.offset < 0) return null;
  return { block: block.id, offset: Math.min(value.offset, block.text.length) };
}
export function letterSourceAnchor(value) {
  return value && blocks[value.block] ? normalizeLetterAnchor({ block: blocks[value.block].id, offset: value.offset }) : null;
}
export function letterReadingAnchor(value) {
  const anchor = normalizeLetterAnchor(value);
  return anchor ? { block: blocks.findIndex(item => item.id === anchor.block), offset: anchor.offset } : null;
}
export function normalizeConclusionsCheckpoint(value, progress) {
  if (!progress.unlocked.includes(CONCLUSIONS_INTRO)) return null;
  const valid = value?.version === 1;
  const anchor = valid ? normalizeLetterAnchor(value.anchor) : null;
  let checkpoint = 'INTRODUCTION';
  if (progress.currentScene !== CONCLUSIONS_INTRO && progress.unlocked.includes(CONCLUSIONS_LETTER)) {
    checkpoint = progress.completed.includes(CONCLUSIONS_LETTER) ? 'COMPLETED'
      : valid && ['LETTER_READY', 'ENVELOPE_OPENING'].includes(value.checkpoint) ? 'LETTER_READY' : 'ENVELOPE_CLOSED';
  }
  return { version: 1, checkpoint, ...(anchor ? { anchor } : {}) };
}
