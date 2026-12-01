import test from 'node:test';
import assert from 'node:assert/strict';
import { typingDuration } from '../src/animations/matriculation-animation.js';

const timing = { digit: 0.14, typingMax: 3 };

test('Le matricole brevi mantengono 140 ms per cifra, inclusi gli zeri', () => {
  for (const value of ['0', '000123', '000000000000']) {
    assert.ok(Math.abs(typingDuration(value.length, timing) - value.length * 0.14) < 1e-10);
  }
});

test('Matricole lunghe adattano l’intervallo rispettando il limite complessivo', () => {
  for (const length of [22, 40, 100, 10000]) {
    const duration = typingDuration(length, timing);
    assert.equal(duration, 3);
    assert.ok(duration / length < timing.digit);
  }
});
