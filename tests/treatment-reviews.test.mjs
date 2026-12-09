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
