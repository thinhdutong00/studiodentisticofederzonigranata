import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initGoogleAnalytics, readAnalyticsConsent, saveAnalyticsConsent, rememberAnalyticsLead,
  GA_CONSENT_KEY, GA_MEASUREMENT_ID,
} from '../src/utils/googleAnalytics.js';

const SITE = 'https://studiodentisticofederzonigranata.it';

function fixture({ host = 'studiodentisticofederzonigranata.it', pathname = '/', search = '', referrer = '', ads } = {}) {
  const values = new Map(), session = new Map(), scripts = [], events = new Map(), windowEvents = new Map();
  const browser = {
    location: { hostname: host, pathname, protocol: 'https:', href: `https://${host}${pathname}${search}` },
    localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
    sessionStorage: {
      getItem: key => session.get(key) ?? null, setItem: (key, value) => session.set(key, value),
      removeItem: key => session.delete(key),
    },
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
  return { browser, doc, values, session, scripts, windowEvents, calls, click };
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
  assert.equal(calls.some(c => c[0] === 'set'), false, 'a global set would also change what the Google Ads tag receives');
  assert.equal(f.doc.documentElement.dataset.statisticsPreference, 'accept');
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

test('the page address is never rewritten in code: redaction is done by the Analytics stream, Ads is left alone', () => {
  const f = fixture({ ads: 'accept', pathname: '/richiesta/', search: '?trattamento=Implantologia&sede=Modena&gclid=CLICK123', referrer: `${SITE}/?sede=Modena` });
  const choose = preference => { f.doc.documentElement.dataset.cookiePreference = preference; f.doc.dispatchEvent({ type: 'fg-cookie-preference' }); };
  saveAnalyticsConsent(true, f.browser, f.doc);
  initGoogleAnalytics(f.browser, f.doc);
  choose('reject');
  choose('accept');
  const calls = f.calls();
  assert.equal(calls.some(c => c[0] === 'set'), false);
  assert.equal(calls.filter(c => c[0] === 'config').length, 1);
  assert.doesNotMatch(JSON.stringify(calls), /CLICK123|Implantologia|Modena|page_location|page_referrer/);
});

test('the statistics choice is published for the advertising module before it starts its tag', () => {
  const f = fixture();
  initGoogleAnalytics(f.browser, f.doc);
  assert.equal(f.doc.documentElement.dataset.statisticsPreference, undefined, 'no choice yet');
  saveAnalyticsConsent(true, f.browser, f.doc);
  assert.equal(f.doc.documentElement.dataset.statisticsPreference, 'accept');
  saveAnalyticsConsent(false, f.browser, f.doc);
  assert.equal(f.doc.documentElement.dataset.statisticsPreference, 'reject');
});

test('a confirmed request is counted once on the thank-you page, only with consent, with no form content', () => {
  const requestId = 'a3fb3f9c-714c-4d7c-af09-51fe594f6251';
  const lead = { requestId, kind: 'contact', source: '/reggio-emilia/' };
  const noConsent = fixture();
  rememberAnalyticsLead(lead, noConsent.browser);
  assert.equal(noConsent.session.size, 0, 'nothing is kept without the statistics consent');

  const form = fixture({ pathname: '/reggio-emilia/' });
  saveAnalyticsConsent(true, form.browser, form.doc);
  initGoogleAnalytics(form.browser, form.doc);
  rememberAnalyticsLead(lead, form.browser);
  assert.equal(form.calls().some(c => c[0] === 'event'), false, 'not sent from the form page');
  assert.doesNotMatch(JSON.stringify([...form.session]), new RegExp(requestId));

  const thanks = fixture({ pathname: '/thank-you-page/' });
  for (const [key, value] of form.session) thanks.session.set(key, value);
  saveAnalyticsConsent(true, thanks.browser, thanks.doc);
  initGoogleAnalytics(thanks.browser, thanks.doc);
  saveAnalyticsConsent(true, thanks.browser, thanks.doc);
  assert.deepEqual(thanks.calls().filter(c => c[0] === 'event'), [
    ['event', 'generate_lead', { send_to: GA_MEASUREMENT_ID, form_kind: 'contact', page_origin: '/reggio-emilia/' }],
  ]);
  assert.equal(thanks.session.size, 0, 'consumed: reload or a new consent event cannot count it twice');
  const order = thanks.calls().map(c => c[0]);
  assert.ok(order.indexOf('config') < order.indexOf('event'));

  const direct = fixture({ pathname: '/thank-you-page/' });
  saveAnalyticsConsent(true, direct.browser, direct.doc);
  initGoogleAnalytics(direct.browser, direct.doc);
  assert.equal(direct.calls().some(c => c[0] === 'event'), false, 'a direct visit to the thank-you page is not a request');

  const odd = fixture({ pathname: '/thank-you-page/' });
  saveAnalyticsConsent(true, odd.browser, odd.doc);
  rememberAnalyticsLead({ requestId, kind: 'PRIVATE kind', source: '/richiesta/?sede=PRIVATE' }, odd.browser);
  initGoogleAnalytics(odd.browser, odd.doc);
  assert.deepEqual(odd.calls().find(c => c[0] === 'event')[2], { send_to: GA_MEASUREMENT_ID, form_kind: 'altro', page_origin: '' });
  rememberAnalyticsLead({ requestId: 'not-a-request', kind: 'contact', source: '/' }, odd.browser);
  assert.equal(odd.session.size, 0);

  const expired = fixture({ pathname: '/thank-you-page/' });
  saveAnalyticsConsent(true, expired.browser, expired.doc);
  rememberAnalyticsLead(lead, expired.browser, Date.now() - 31 * 60 * 1000);
  initGoogleAnalytics(expired.browser, expired.doc);
  assert.equal(expired.calls().some(c => c[0] === 'event'), false);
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
  assert.deepEqual(f.calls().filter(c => c[0] === 'event'), [
    ['event', 'click_telefono', { send_to: GA_MEASUREMENT_ID, link_url: 'tel:+39059345557' }],
    ['event', 'click_whatsapp', { send_to: GA_MEASUREMENT_ID, link_url: 'https://wa.me/' }],
  ]);
  assert.doesNotMatch(JSON.stringify(f.calls()), /PRIVATE/);
  saveAnalyticsConsent(false, f.browser, f.doc);
  f.click('tel:+39059345557');
  assert.equal(f.calls().filter(c => c[0] === 'event').length, 2);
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
