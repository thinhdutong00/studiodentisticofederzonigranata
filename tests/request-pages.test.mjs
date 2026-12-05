import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { buildSheetPayload, classifyAttribution, validateBooking } from '../server/booking.js';
import { deriveAttribution } from '../src/utils/attribution.js';
import { businessProfileRequestPath, isBusinessProfileRequestPath, requestPagePath, requestPagePaths } from '../src/data/requestPages.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const origin = 'https://studiodentisticofederzonigranata.it';
const visit = (path, query = '', referrer = '') =>
  deriveAttribution({ origin, href: origin + path + query, search: query, referrer });

test('/richiedi-una-visita/ è la stessa pagina di /richiesta/', () => {
  assert.equal(requestPagePath, '/richiesta/');
  assert.equal(businessProfileRequestPath, '/richiedi-una-visita/');
  assert.deepEqual(requestPagePaths, ['/richiesta/', '/richiedi-una-visita/']);
  // Un solo file per i due indirizzi: nessuna copia che possa divergere.
  assert.ok(!existsSync(new URL('../src/pages/richiesta.astro', import.meta.url)));
  assert.ok(!existsSync(new URL('../src/pages/richiedi-una-visita.astro', import.meta.url)));
  const page = read('src/pages/[requestPage].astro');
  const slugs = requestPagePaths.map((path) => `'${path.replaceAll('/', '')}'`).join(', ');
  assert.ok(page.includes(`[${slugs}].map((requestPage) => ({ params: { requestPage } }))`), 'indirizzi uguali a requestPages.js');
  assert.ok(page.includes(`canonicalPath="${requestPagePath}"`), 'la copia dichiara /richiesta/ come indirizzo canonico');
  // L'ordine degli stili dipende dagli import: restano quelli della pagina originale.
  const imports = page.slice(0, page.indexOf('export function getStaticPaths')).split('\n').filter((line) => line.startsWith('import '));
  assert.deepEqual(imports, [
    "import { seoTitle } from '../utils/seoTitle';",
    "import BaseLayout from '../components/BaseLayout.astro';",
    "import BookingFields from '../components/BookingFields.astro';",
    "import { bookingAgeRangeOptions } from '../data/bookingForms';",
    "import { site } from '../data/site';",
    "import '../styles/booking-questionnaire.css';",
    "import '../styles/request-questionnaire-theme.css';",
  ]);
  assert.ok(page.includes('data-booking-kind="treatment"'));
});

test('la copia per le schede Google resta fuori dalla sitemap e dai collegamenti del sito', () => {
  assert.ok(read('src/pages/sitemap.xml.ts').includes("'/richiesta/'"));
  assert.ok(!read('src/pages/sitemap.xml.ts').includes('richiedi-una-visita'));
  for (const file of ['src/components/Header.astro', 'src/components/Footer.astro', 'src/data/site.ts']) {
    assert.ok(!read(file).includes('richiedi-una-visita'), `${file} non deve collegare la copia`);
  }
});

test('chi entra da /richiedi-una-visita/ è registrato nel foglio come Google Maps', () => {
  assert.equal(isBusinessProfileRequestPath('/richiedi-una-visita'), true);
  assert.equal(isBusinessProfileRequestPath('/richiesta/'), false);
  assert.equal(isBusinessProfileRequestPath(''), false);
  assert.equal(isBusinessProfileRequestPath(undefined), false);
  // App di Maps: nessun referrer. Pannello della ricerca: referrer generico di Google.
  assert.equal(classifyAttribution(visit(businessProfileRequestPath)), 'Google Maps');
  assert.equal(classifyAttribution(visit('/richiedi-una-visita')), 'Google Maps');
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '', 'https://www.google.com/')), 'Google Maps');
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '', 'https://www.google.it/search')), 'Google Maps');
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '?sede=Modena')), 'Google Maps');
  // Stessa scheda del browser già passata dal sito: l'ingresso ricordato è un altro, ma l'invio parte da qui.
  assert.equal(classifyAttribution({ ...visit(requestPagePath), source: businessProfileRequestPath }), 'Google Maps');
  assert.equal(classifyAttribution({ ...visit('/', '?gclid=example'), source: businessProfileRequestPath }), 'Google Ads');
  // I segnali espliciti restano prioritari.
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '?gclid=example')), 'Google Ads');
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '?utm_source=google&utm_medium=cpc')), 'Google Ads');
  assert.equal(classifyAttribution(visit(businessProfileRequestPath, '?utm_source=facebook&utm_medium=social')), 'Altro');
  // /richiesta/ non cambia.
  assert.equal(classifyAttribution(visit(requestPagePath)), 'Diretto');
  assert.equal(classifyAttribution(visit(requestPagePath, '', 'https://www.google.it/')), 'Google organico');
});

test('la richiesta inviata da /richiedi-una-visita/ arriva al foglio con pagina, ingresso e provenienza', () => {
  const data = validateBooking({
    kind: 'treatment', requestId: 'a3fb3f9c-714c-4d7c-af09-51fe594f6251',
    fullName: 'Test tecnico', phone: '+39 333 000 0000', email: 'test@example.com',
    privacyConsent: true, website: '', source: businessProfileRequestPath,
    office: 'Modena', ageRange: '26–35 anni', treatment: 'Implantologia', treatmentCategory: 'Implantologia',
    problem: 'Sostituire un singolo dente', preferredDates: '2026-12-15', preferredTimes: '10:00', scheduleAcknowledged: true,
    ...visit(businessProfileRequestPath),
  });
  const payload = buildSheetPayload(data, { GOOGLE_SHEETS_WEBHOOK_SECRET: 'x'.repeat(32), GOOGLE_SHEETS_RECORD_TYPE: 'TEST' });
  assert.equal(payload.provenienza, 'Google Maps');
  assert.equal(payload.pagina, '/richiedi-una-visita/');
  assert.equal(payload.paginaIngresso, '/richiedi-una-visita/');
  assert.equal(payload.sede, 'Modena');
  assert.equal(payload.servizio, 'Implantologia');
});
