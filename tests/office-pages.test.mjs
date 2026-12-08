import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const officeData = read('src/data/officePages.ts');
const officePage = read('src/components/OfficePage.astro');
const siteData = read('src/data/site.ts');

test('le pagine sede hanno title e description riferiti alla città', () => {
  assert.ok(officeData.includes("seoTitle: 'Dentista a Modena per tutta la famiglia | Federzoni Granata'"), 'title di Modena');
  assert.ok(officeData.includes("seoTitle: 'Dentista a Reggio Emilia | Studio Federzoni Granata'"), 'title di Reggio Emilia');
  for (const city of ['Modena', 'Reggio Emilia']) {
    assert.ok(officeData.includes(`'Studio dentistico a ${city}, in Via`), `description di ${city}`);
  }
  const slug = read('src/pages/[...slug].astro');
  assert.ok(slug.includes('officePage?.seoTitle') && slug.includes('officePage?.seoDescription'));
});

test('recapiti delle pagine sede coerenti con i dati del sito', () => {
  for (const [phoneHref, street] of [
    ['tel:+39059345557', 'Via Giovanni Segantini'],
    ['tel:+390522436618', 'Via Guido da Castello 8'],
  ]) {
    assert.ok(siteData.includes(`"phoneHref": "${phoneHref}"`));
    assert.ok(officeData.includes(`phoneHref: '${phoneHref}'`));
    assert.ok(siteData.includes(street) && officeData.includes(street));
  }
  assert.ok(siteData.includes('Dal Lunedì al Venerdì: 10:00 – 19:00; Sabato e Domenica: CHIUSO'));
  assert.ok(officeData.includes("opens: '10:00'") && officeData.includes("closes: '19:00'"));
});

test('la pagina sede ha un solo H1 con "Studio dentistico a", azioni in apertura e dati strutturati', () => {
  assert.equal(officePage.split('<h1').length - 1, 1);
  assert.ok(officeData.includes("heroKicker: 'Studio dentistico a'"));
  const hero = officePage.slice(officePage.indexOf('class="office-hero"'), officePage.indexOf('<figure class="office-media">'));
  assert.ok(hero.includes('href="#prenota"') && hero.includes('href={office.phoneHref}'));
  assert.ok(officePage.includes('id="prenota"'));
  assert.ok(officePage.includes('type="application/ld+json"'));
  assert.ok(officeData.includes("'@type': 'Dentist'") && officeData.includes('openingHoursSpecification'));
  assert.ok(officeData.includes("'@type': 'GeoCoordinates'") && officeData.includes('hasMap: office.google.url'));
  assert.ok(!officeData.includes('aggregateRating'), 'la valutazione Google non va marcata nei dati strutturati');
});

test('la sezione finale punta sul modulo e non mostra il numero di telefono', () => {
  const contact = officePage.slice(officePage.indexOf('<section id="prenota"'), officePage.indexOf('<script type="application/ld+json"'));
  assert.ok(!contact.includes('phoneHref') && !contact.includes('phoneDisplay') && !contact.includes('tel:'));
  const steps = officePage.slice(officePage.indexOf('const bookingSteps = ['), officePage.indexOf('---', 10));
  assert.ok(!steps.includes('phone') && !/chiama/i.test(steps));
});

test('il modulo della pagina sede invia la sede senza cambiare il tipo di richiesta', () => {
  assert.ok(officePage.includes('office={office.city}'));
  const form = read('src/components/ContactForm.astro');
  assert.ok(form.includes('{office && <input type="hidden" name="office" value={office} />}'));
  assert.ok(form.includes('data-booking-kind="contact"'));
  assert.ok(form.includes("title = 'Compila il modulo contatti per ulteriori informazioni!'"), 'le altre pagine mantengono il titolo attuale');
  const server = read('server/booking.js');
  assert.ok(server.includes("!['Modena', 'Reggio Emilia'].includes(data.office)"));
});

test('menu, piè di pagina, home e orari-e-sedi collegano le pagine sede', () => {
  const header = read('src/components/Header.astro');
  const contacts = header.slice(header.indexOf('const siteMenuContacts = ['), header.indexOf('const siteMenuClinical'));
  assert.ok(contacts.includes('site.offices.map') && contacts.includes('office.href'));
  const footer = read('src/components/Footer.astro');
  assert.equal(footer.split('...officeLinks,').length - 1, 2);
  assert.ok(footer.includes('showOfficeLinks = false'), 'nelle landing il piè di pagina non aggiunge i link alle sedi');
  assert.ok(read('src/components/BaseLayout.astro').includes('<Footer showOfficeLinks />'));
  assert.ok(read('src/components/ScrapedHome.astro').includes('class="locations-office-links"'));
  assert.ok(read('src/pages/orari-e-sedi.astro').includes('<LocationsSection showOfficeLinks />'));
  const locations = read('src/components/LocationsSection.astro');
  assert.ok(locations.includes('showOfficeLinks = false'), 'nelle landing i link alle sedi restano disattivati');
});

test('/richiesta/ conserva la sede anche senza trattamento', () => {
  const request = read('src/pages/[requestPage].astro');
  assert.ok(request.includes('const preselectOfficeFromUrl = () => {'));
  assert.equal(request.split('preselectOfficeFromUrl();').length - 1, 2);
});

test('ogni trattamento della pagina sede ha la propria icona, la stessa di /trattamenti/', () => {
  const icons = read('src/components/TreatmentIcon.astro');
  const map = officeData.slice(officeData.indexOf('const treatmentIconByHref'), officeData.indexOf('export const officeTreatments'));
  const pairs = Array.from(map.matchAll(/'(\/[^']+\/)': '([a-z]+)'/g), (match) => [match[1], match[2]]);
  assert.equal(pairs.length, 14);
  assert.equal(new Set(pairs.map(([, icon]) => icon)).size, 14, 'nessuna icona ripetuta');
  const treatmentsPage = read('src/pages/trattamenti.astro');
  for (const [href, icon] of pairs) {
    assert.ok(siteData.includes(`"href": "${href}"`), `${href} esiste nel menu dei trattamenti`);
    assert.ok(icons.includes(`icon === '${icon}'`), `icona ${icon} disponibile`);
    assert.ok(treatmentsPage.includes(`'${href}': '${icon}'`), `${href} usa la stessa icona di /trattamenti/`);
  }
  assert.ok(officePage.includes('<TreatmentIcon icon={treatment.icon} />'));
});


test('ogni sede usa la propria scheda Google e tre recensioni di quella scheda', () => {
  for (const [cid, latitude, longitude] of [
    ['9598969113766060980', '44.6359354', '10.9139333'],
    ['7731985142356457652', '44.6975445', '10.6290509'],
  ]) {
    assert.ok(officeData.includes(`url: 'https://www.google.com/maps?cid=${cid}'`));
    assert.ok(officeData.includes(`latitude: ${latitude},`) && officeData.includes(`longitude: ${longitude},`));
  }
  assert.equal(officeData.split('        author: ').length - 1, 6);
  assert.ok(officePage.includes('{googleReviewsLabel}'));
  assert.ok(!officePage.includes('checkedOn'), 'il mese di lettura resta nei dati, non nella pagina');
  assert.ok(officeData.includes("checkedOn: 'dicembre 2026'"));
});

test('da cellulare la pagina sede ha il tasto fisso che porta al modulo', () => {
  assert.ok(officePage.includes('data-treatment-sticky-hero'));
  const sticky = officePage.slice(officePage.indexOf('<div class="office-sticky">'), officePage.indexOf('<script type="application/ld+json"'));
  assert.ok(sticky.includes('<TreatmentStickyCta') && sticky.includes('href="#prenota"') && sticky.includes('mobileHideFrom="#prenota"'));
  assert.ok(sticky.includes('mobileLabel="Prenota una visita"') && !sticky.includes('tel:'));
});

test('il modulo delle pagine sede ha una sola casella per nome e cognome', () => {
  const form = read('src/components/ContactForm.astro');
  const office = read('src/components/OfficePage.astro');
  assert.ok(office.includes('office={office.city}\n        singleNameField'));
  assert.ok(form.includes('<label class="full-span">Nome e cognome'));
  assert.ok(form.includes('name="fullName" placeholder="Nome e cognome" autocomplete="name" minlength="2" maxlength="120" required'));
  // Le altre pagine restano con Nome + Cognome.
  assert.ok(form.includes('name="lastName" placeholder="Cognome"'));
  assert.ok(form.includes('singleNameField = false'));
});

test('nel modulo delle pagine sede il messaggio è segnato come facoltativo', () => {
  const form = read('src/components/ContactForm.astro');
  const office = read('src/components/OfficePage.astro');
  assert.ok(office.includes('singleNameField\n        optionalMessage\n      />'));
  assert.ok(form.includes('<span>Messaggio <span class="contact-form-optional">(facoltativo)</span></span>'));
  assert.ok(form.includes("optionalMessage = false"));
  assert.ok(!/<textarea name="message"[^>]*required/.test(form));
});
