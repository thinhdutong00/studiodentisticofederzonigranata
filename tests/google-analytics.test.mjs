import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initGoogleAnalytics, readAnalyticsConsent, saveAnalyticsConsent, measurementUrl,
  GA_CONSENT_KEY, GA_MEASUREMENT_ID,
} from '../src/utils/googleAnalytics.js';

const SITE = 'https://studiodentisticofederzonigranata.it';

function fixture({ host = 'studiodentisticofederzonigranata.it', pathname = '/', search = '', referrer = '', ads } = {}) {
  const values = new Map(), scripts = [], events = new Map(), windowEvents = new Map();
  const browser = {
    location: { hostname: host, pathname, protocol: 'https:', href: `https://${host}${pathname}${search}` },
    localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
    CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    addEventListener: (name, fn) => windowEvents.set(name, fn),
  };
  browser.top = browser;
  const doc = {
    documentElement: { dataset: ads ? { cookiePreference: ads } : {} }, cookie: '', referrer,
    dispatchEvent: event => events.get(event.type)?.(event),
    addEventListener: (name, fn) => events.set(name, fn),
    createElement: () => ({ listeners: {}, addEventListener(name, fn) { this.listeners[name] = fn; } }),
    head: { append: script => scripts.push(script) },
  };
  const calls = () => Array.from(browser.dataLayer || [], args => JSON.parse(JSON.stringify(Array.from(args))));
  const click = href => events.get('click')?.({ target: { closest: () => (href ? { getAttribute: () => href } : null) } });
  return { browser, doc, values, scripts, windowEvents, calls, click };
}

test('no Google Analytics script, queue or cookie before the statistics choice, whatever the advertising choice', () => {
  for (const ads of [undefined, 'accept', 'reject']) {
    const f = fixture({ ads });
    f.values.set('fg-cookie-preference-v2', 'accept');
    f.values.set('fg-clarity-consent-v1', JSON.stringify({ version: 1, analytics: true, expiresAt: Date.now() + 1000 }));
    initGoogleAnalytics(f.browser, f.doc);
    assert.equal(f.scripts.length, 0);
    assert.equal(f.browser.dataLayer, undefined);
    assert.equal(readAnalyticsConsent(f.browser), null);
    saveAnalyticsConsent(false, f.browser, f.doc);
    assert.equal(f.scripts.length, 0);
    assert.equal(f.calls().some(c => c[0] === 'config' || c[0] === 'event'), false);
    assert.equal(f.doc.documentElement.dataset.analyticsStatus, 'off');
  }
});

test('consent loads one tag: denied defaults first, only analytics_storage granted, signals and personalization off', () => {
  const f = fixture();
  initGoogleAnalytics(f.browser, f.doc);
  saveAnalyticsConsent(true, f.browser, f.doc);
  saveAnalyticsConsent(true, f.browser, f.doc);
  initGoogleAnalytics(f.browser, f.doc);
  assert.equal(f.scripts.length, 1);
  assert.equal(f.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID);
  const calls = f.calls();
  assert.deepEqual(calls[0], ['consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
  }]);
  assert.deepEqual(calls[1], ['consent', 'update', { analytics_storage: 'granted' }]);
  assert.ok(calls.filter(c => c[0] === 'consent' && c[1] === 'update').every(c => Object.keys(c[2]).join() === 'analytics_storage'));
  const configs = calls.filter(c => c[0] === 'config');
  assert.equal(configs.length, 1);
  assert.equal(configs[0][1], GA_MEASUREMENT_ID);
  assert.equal(configs[0][2].allow_google_signals, false);
  assert.equal(configs[0][2].allow_ad_personalization_signals, false);
  assert.equal('page_location' in configs[0][2], false, 'gtag.js ignores page_location inside config');
  assert.equal(configs[0][2].send_page_view, false, 'the automatic page view would carry the full address');
  assert.deepEqual(calls.map(c => c[0]).filter(name => ['set', 'config', 'event'].includes(name)), ['set', 'config', 'event']);
  assert.deepEqual(calls.find(c => c[0] === 'set')[1], { page_location: `${SITE}/` });
  assert.deepEqual(calls.filter(c => c[0] === 'event'), [['event', 'page_view', { page_location: `${SITE}/`, send_to: GA_MEASUREMENT_ID }]]);
  assert.equal(calls.filter(c => c[0] === 'js').length, 1);
  assert.equal(f.doc.documentElement.dataset.analyticsStatus, 'loading');
  f.scripts[0].listeners.load();
  assert.equal(f.doc.documentElement.dataset.analyticsStatus, 'ready');
});

test('an existing Google Ads queue is reused without repeating defaults or the js timestamp', () => {
  const f = fixture({ ads: 'accept' });
  f.browser.dataLayer = [];
  f.browser.gtag = function () { f.browser.dataLayer.push(arguments); };
  f.browser.gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied' });
  f.browser.gtag('js', new Date());
  saveAnalyticsConsent(true, f.browser, f.doc);
  initGoogleAnalytics(f.browser, f.doc);
  const calls = f.calls();
  assert.equal(calls.filter(c => c[0] === 'consent' && c[1] === 'default').length, 1);
  assert.equal(calls.filter(c => c[0] === 'js').length, 1);
  assert.equal(calls.filter(c => c[0] === 'config').length, 1);
});

test('form pre-selections and other query values never reach Analytics; campaign labels do', () => {
  assert.equal(measurementUrl(`${SITE}/richiesta/?trattamento=Parodontologia&motivo=Gengive+che+sanguinano&sede=Modena`), `${SITE}/richiesta/`);
  assert.equal(measurementUrl(`${SITE}/?email=PRIVATE%40example.com&utm_source=newsletter&utm_medium=email#top`), `${SITE}/?utm_source=newsletter&utm_medium=email`);
  assert.equal(measurementUrl(`${SITE}/visita-ortodonzia/?gclid=CLICK123&creative=77&gad_campaignid=14399568427`, true), `${SITE}/visita-ortodonzia/?gad_campaignid=14399568427&gclid=CLICK123`);
  assert.equal(measurementUrl('https://www.google.com/search?q=PRIVATE+QUERY'), 'https://www.google.com/search');
  for (const value of ['', 'not a url', 'javascript:alert(1)', 'data:text/html,PRIVATE']) assert.equal(measurementUrl(value), '');
});

test('ad click identifiers need the separate advertising consent; without it the visit is only labelled paid search', () => {
  for (const id of ['gclid', 'gbraid', 'wbraid']) {
    const url = `${SITE}/visita-parodontologia/?${id}=CLICK123`;
    assert.equal(measurementUrl(url, false), `${SITE}/visita-parodontologia/?utm_source=google&utm_medium=cpc`);
    assert.equal(measurementUrl(url, true), `${SITE}/visita-parodontologia/?${id}=CLICK123`);
    assert.doesNotMatch(measurementUrl(url + '&utm_source=bing', false), /CLICK123|google/);
  }
  for (const ads of [undefined, 'reject']) {
    const f = fixture({ ads, pathname: '/richiesta/', search: '?trattamento=Implantologia&gclid=CLICK123', referrer: `${SITE}/?sede=Modena` });
    saveAnalyticsConsent(true, f.browser, f.doc);
    initGoogleAnalytics(f.browser, f.doc);
    const location = f.calls().find(c => c[0] === 'set')[1];
    assert.equal(location.page_location, `${SITE}/richiesta/?utm_source=google&utm_medium=cpc`);
    assert.equal(location.page_referrer, `${SITE}/`);
    assert.deepEqual(f.calls().find(c => c[0] === 'event'), ['event', 'page_view', { ...location, send_to: GA_MEASUREMENT_ID }]);
    assert.doesNotMatch(JSON.stringify(f.calls()), /CLICK123|Implantologia|Modena/);
  }
  const f = fixture({ ads: 'accept', pathname: '/richiesta/', search: '?trattamento=Implantologia&gclid=CLICK123' });
  saveAnalyticsConsent(true, f.browser, f.doc);
  initGoogleAnalytics(f.browser, f.doc);
  assert.equal(f.calls().find(c => c[0] === 'set')[1].page_location, `${SITE}/richiesta/?gclid=CLICK123`);
  assert.equal(f.calls().find(c => c[0] === 'event')[2].page_location, `${SITE}/richiesta/?gclid=CLICK123`);
});

test('a later advertising choice updates the address sent with the following events, in both directions', () => {
  const f = fixture({ pathname: '/visita-ortodonzia/', search: '?gclid=CLICK123&motivo=PRIVATE' });
  const choose = preference => { f.doc.documentElement.dataset.cookiePreference = preference; f.doc.dispatchEvent({ type: 'fg-cookie-preference' }); };
  initGoogleAnalytics(f.browser, f.doc);
  choose('accept');
  assert.equal(f.browser.dataLayer, undefined, 'an advertising choice alone never starts Analytics');
  saveAnalyticsConsent(true, f.browser, f.doc);
  choose('reject');
  choose('accept');
  assert.deepEqual(f.calls().filter(c => c[0] === 'set').map(c => c[1].page_location), [
    `${SITE}/visita-ortodonzia/?gclid=CLICK123`,
    `${SITE}/visita-ortodonzia/?utm_source=google&utm_medium=cpc`,
    `${SITE}/visita-ortodonzia/?gclid=CLICK123`,
  ]);
  assert.equal(f.calls().filter(c => c[0] === 'config').length, 1);
  assert.equal(f.calls().filter(c => c[1] === 'page_view').length, 1);
  assert.doesNotMatch(JSON.stringify(f.calls()), /PRIVATE/);
  saveAnalyticsConsent(false, f.browser, f.doc);
  choose('reject');
  assert.equal(f.calls().filter(c => c[0] === 'set').length, 3);
});

test('phone and WhatsApp clicks are counted only with consent and carry no visitor data', () => {
  const f = fixture();
  initGoogleAnalytics(f.browser, f.doc);
  f.click('tel:+39059345557');
  assert.equal(f.browser.dataLayer, undefined);
  saveAnalyticsConsent(true, f.browser, f.doc);
  f.click('tel:+39 059 345557');
  f.click('https://wa.me/393516737049?text=PRIVATE%20MESSAGE');
  f.click('https://www.instagram.com/federzonigranatadentista/');
  f.click('mailto:PRIVATE@example.com');
  f.click(null);
  assert.deepEqual(f.calls().filter(c => c[0] === 'event' && c[1] !== 'page_view'), [
    ['event', 'click_telefono', { link_url: 'tel:+39059345557', send_to: GA_MEASUREMENT_ID }],
    ['event', 'click_whatsapp', { link_url: 'https://wa.me/', send_to: GA_MEASUREMENT_ID }],
  ]);
  assert.ok(f.calls().filter(c => c[0] === 'event').every(c => c[2].send_to === GA_MEASUREMENT_ID), 'nothing is routed to the Google Ads tag');
  assert.doesNotMatch(JSON.stringify(f.calls()), /PRIVATE/);
  saveAnalyticsConsent(false, f.browser, f.doc);
  f.click('tel:+39059345557');
  assert.equal(f.calls().filter(c => c[0] === 'event').length, 3);
});

test('revocation denies storage, disables the property, clears its cookies; a new consent resumes without a second tag', () => {
  const f = fixture();
  saveAnalyticsConsent(true, f.browser, f.doc);
  initGoogleAnalytics(f.browser, f.doc);
  saveAnalyticsConsent(false, f.browser, f.doc);
  assert.equal(f.doc.documentElement.dataset.analyticsStatus, 'stopped');
  assert.equal(f.browser['ga-disable-' + GA_MEASUREMENT_ID], true);
  assert.deepEqual(f.calls().filter(c => c[0] === 'consent').at(-1), ['consent', 'update', { analytics_storage: 'denied' }]);
  assert.match(f.doc.cookie, /^_ga_BQ5EWB6B8M=; Max-Age=0/);
  saveAnalyticsConsent(true, f.browser, f.doc);
  assert.equal(f.browser['ga-disable-' + GA_MEASUREMENT_ID], false);
  assert.equal(f.scripts.length, 1);
  assert.equal(f.calls().filter(c => c[0] === 'config').length, 1);
  assert.equal(f.calls().filter(c => c[1] === 'page_view').length, 1, 'the page is not counted twice');
  assert.equal(f.calls().filter(c => c[0] === 'consent').at(-1)[2].analytics_storage, 'granted');
});

test('another tab changing the choice is applied here too', () => {
  const f = fixture();
  initGoogleAnalytics(f.browser, f.doc);
  f.values.set(GA_CONSENT_KEY, JSON.stringify({ version: 1, statistics: true, expiresAt: Date.now() + 60_000 }));
  f.windowEvents.get('storage')({ key: GA_CONSENT_KEY });
  assert.equal(f.scripts.length, 1);
  f.values.set(GA_CONSENT_KEY, JSON.stringify({ version: 1, statistics: false, expiresAt: Date.now() + 60_000 }));
  f.windowEvents.get('storage')({ key: null });
  assert.equal(f.doc.documentElement.dataset.analyticsStatus, 'stopped');
});

test('Analytics is excluded from previews, local hosts, insecure origins and embedded frames', () => {
  for (const modify of [f => { f.browser.location.hostname = 'example-preview.vercel.app'; }, f => { f.browser.location.hostname = 'localhost'; }, f => { f.browser.location.protocol = 'http:'; }, f => { f.browser.top = {}; }]) {
    const f = fixture(); modify(f);
    saveAnalyticsConsent(true, f.browser, f.doc);
    initGoogleAnalytics(f.browser, f.doc);
    assert.equal(f.scripts.length, 0);
    assert.equal(f.browser.dataLayer, undefined);
  }
});

test('expired, corrupted or blocked storage cannot imply consent; an explicit current-page choice still works', () => {
  const f = fixture();
  saveAnalyticsConsent(true, f.browser, f.doc, 1000);
  assert.equal(readAnalyticsConsent(f.browser, 2000), true);
  assert.equal(readAnalyticsConsent(f.browser, 1000 + 181 * 86400000), null);
  f.values.set(GA_CONSENT_KEY, '{broken');
  assert.equal(readAnalyticsConsent(f.browser), null);
  f.values.set(GA_CONSENT_KEY, JSON.stringify({ version: 1, analytics: true, expiresAt: Date.now() + 1000 }));
  assert.equal(readAnalyticsConsent(f.browser), null, 'a Clarity-shaped record is not statistics consent');
  Object.defineProperty(f.browser, 'localStorage', { get() { throw Error('blocked'); } });
  initGoogleAnalytics(f.browser, f.doc);
  assert.equal(f.scripts.length, 0);
  saveAnalyticsConsent(true, f.browser, f.doc);
  assert.equal(f.scripts.length, 1);
});
