import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const variables = await readFile(new URL('src/styles/variables.css', root), 'utf8');
const colors = Object.fromEntries([...variables.matchAll(/(--color-[\w-]+):\s*(#[\da-f]{6});/gi)]
  .map(([, token, hex]) => [token, hex]));

function luminance(hex) {
  return hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(first, second) {
  const [light, dark] = [luminance(colors[first]), luminance(colors[second])].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

for (const background of ['--color-background', '--color-surface']) {
  test(`Testi e messaggi accessibili su ${background}`, () => {
    for (const foreground of ['--color-gold-primary', '--color-gold-light', '--color-ivory', '--color-text-muted', '--color-error', '--color-success']) {
      assert.ok(contrast(foreground, background) >= 4.5, `${foreground} richiede almeno 4.5:1`);
    }
  });
  test(`Bordi e indicatore focus accessibili su ${background}`, () => {
    assert.ok(contrast('--color-gold-muted', background) >= 3);
    assert.ok(contrast('--color-ivory', background) >= 3);
  });
}

test('Testo nero del pulsante leggibile in default e hover', () => {
  for (const background of ['--color-gold-primary', '--color-gold-light']) {
    assert.ok(contrast('--color-background', background) >= 4.5);
  }
});

test('Testo scuro e cornice della pagina interna leggibili su avorio', () => {
  assert.ok(contrast('--color-background', '--color-ivory') >= 7);
  assert.ok(contrast('--color-gold-muted', '--color-ivory') >= 3);
});

test('Font locali WOFF2 con licenze di redistribuzione incluse', async () => {
  let fontCount = 0;
  for (const directory of ['cinzel', 'cormorant-garamond', 'great-vibes']) {
    const base = new URL(`public/assets/fonts/${directory}/`, root);
    const license = await readFile(new URL('OFL.txt', base), 'utf8');
    assert.match(license, /SIL OPEN FONT LICENSE Version 1\.1/);
    for (const file of await readdir(base)) {
      if (!file.endsWith('.woff2')) continue;
      const data = await readFile(new URL(file, base));
      assert.equal(data.subarray(0, 4).toString(), 'wOF2');
      fontCount += 1;
    }
  }
  assert.equal(fontCount, 4);
});

test('La build di produzione esclude preview e dati dimostrativi', async () => {
  const directory = new URL('dist/assets/', root);
  const files = (await readdir(directory)).filter((file) => file.endsWith('.js'));
  assert.ok(files.length > 0, 'Eseguire npm run build prima di npm test');
  for (const file of files) {
    const source = await readFile(new URL(file, directory), 'utf8');
    assert.doesNotMatch(source, /design-system-preview|design-demo-form|data-motion-target|data-demo-button/i);
  }
  const html = await readFile(new URL('dist/index.html', root), 'utf8');
  assert.match(html, /Graduation Story/);
  assert.doesNotMatch(html, /<input|design-demo-form/);
});
