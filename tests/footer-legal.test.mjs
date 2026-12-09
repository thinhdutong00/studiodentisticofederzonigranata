import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const footer = readFileSync(new URL('../src/components/Footer.astro', import.meta.url), 'utf8');

test('piè di pagina: ragione sociale delle fatture e partita IVA da computer e da cellulare', () => {
  assert.ok(footer.includes("const legalName = 'Studio Federzoni Granata Odontoiatri Associati';"));
  assert.ok(footer.includes("const vatNumber = '02082850369';"));
  for (const cls of ['footer-copyright-desktop', 'footer-copyright-mobile']) {
    assert.ok(footer.includes(`<span class="${cls}">© {new Date().getFullYear()} {legalName} | {vatLabel}</span>`), cls);
  }
  assert.ok(footer.includes('const vatLabel = `P.\\u00a0IVA\\u00a0${vatNumber}`;'));
  assert.ok(!footer.includes('Ass.ti'));
});
