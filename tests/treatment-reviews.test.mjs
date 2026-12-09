import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('le pagine trattamento mostrano stelle e recensioni Google sotto la descrizione', () => {
  const page = read('src/components/TreatmentMarketingPage.astro');
  const lead = page.indexOf('<p class="treatment-lead">');
  const reviews = page.indexOf('<a class="treatment-reviews" href="/recensioni/">');
  const trust = page.indexOf('<ul class="treatment-trust-list"');
  assert.ok(lead > 0 && reviews > lead && trust > reviews, 'recensioni tra descrizione ed elenco');
  assert.ok(page.includes('Leggi le recensioni'));
  assert.ok(page.includes('fill: #fbbc04;'), 'stelle gialle');
  // Numeri presi dalle schede Google delle sedi, non scritti a mano nel componente.
  assert.ok(page.includes("import { officePages } from '../data/officePages';"));
  assert.ok(page.includes('office.google.reviewCount') && page.includes('office.google.rating'));
});
