import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('le pagine trattamento mostrano stelle e recensioni Google sotto la descrizione', () => {
  for (const [file, leadClass, trustClass] of [
    ['src/components/TreatmentMarketingPage.astro', 'class="treatment-lead"', 'class="treatment-trust-list"'],
    ['src/pages/sbiancamento.astro', 'class="whitening-lead"', 'class="whitening-trust-list"'],
  ]) {
    const page = read(file);
    const lead = page.indexOf(leadClass);
    const reviews = page.indexOf('<GoogleReviewsBadge />');
    const trust = page.indexOf(trustClass);
    assert.ok(lead > 0 && reviews > lead && trust > reviews, `${file}: recensioni tra descrizione ed elenco`);
  }
});

test('il riquadro recensioni usa i numeri delle schede Google delle sedi', () => {
  const badge = read('src/components/GoogleReviewsBadge.astro');
  assert.ok(badge.includes('href="/recensioni/"') && badge.includes('Leggi le recensioni'));
  assert.ok(badge.includes('fill: #fbbc04;'), 'stelle gialle');
  assert.ok(badge.includes("import { officePages } from '../data/officePages';"));
  assert.ok(badge.includes('office.google.reviewCount') && badge.includes('office.google.rating'));
});

test("l'elenco nell'apertura delle pagine trattamento ha un'icona per voce, non i pallini", () => {
  const iconsFile = read('src/data/trustIcons.ts');
  const names = [...iconsFile.matchAll(/^  (\w+): /gm)].map((match) => match[1]);
  const data = read('src/data/treatmentMarketing.ts') + read('src/pages/igiene-orale-prevenzione.astro');
  const used = [...data.matchAll(/\{ icon: '(\w+)', text: '[^']+' \}/g)].map((match) => match[1]);
  assert.equal(used.length, 39, '13 pagine × 3 voci');
  for (const icon of used) assert.ok(names.includes(icon), `icona ${icon} disegnata`);
  const whitening = read('src/pages/sbiancamento.astro');
  for (const icon of [...whitening.matchAll(/<TreatmentTrustIcon name="(\w+)" \/>/g)].map((m) => m[1])) {
    assert.ok(names.includes(icon), `icona ${icon} disegnata`);
  }
  for (const file of ['src/components/TreatmentMarketingPage.astro', 'src/pages/sbiancamento.astro']) {
    const page = read(file);
    assert.ok(page.includes('<TreatmentTrustIcon'), `${file}: icone`);
    assert.ok(!/trust-list li::before/.test(page), `${file}: niente pallini`);
  }
});
