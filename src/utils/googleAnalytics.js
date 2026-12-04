// Google Analytics 4 is separate from Google Ads and Clarity: neither choice is statistics consent.
// Basic consent mode: no Google Analytics script/network request before explicit consent.
export const GA_MEASUREMENT_ID = 'G-BQ5EWB6B8M';
export const GA_CONSENT_KEY = 'fg-ga-consent-v1';
export const GA_CONSENT_EVENT = 'fg-ga-preference';
const LIFETIME = 180 * 24 * 60 * 60 * 1000;
const HOSTS = new Set(['studiodentisticofederzonigranata.it', 'www.studiodentisticofederzonigranata.it']);
const LEAD_KEY = 'fg-ga-lead-v1';
const LEAD_TTL = 30 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const THANK_YOU_PATHS = new Set(['/thank-you-page', '/thank-you-page/']);
const initialized = new WeakSet();

export function isAnalyticsHost(browser = window) {
  return browser.top === browser && browser.location.protocol === 'https:'
    && HOSTS.has(browser.location.hostname);
}

export function readAnalyticsConsent(browser = window, now = Date.now()) {
  try {
    const choice = JSON.parse(browser.localStorage.getItem(GA_CONSENT_KEY));
    if (choice?.version === 1 && typeof choice.statistics === 'boolean'
      && choice.expiresAt > now && choice.expiresAt <= now + LIFETIME) return choice.statistics;
  } catch { /* Storage failures must not interrupt the site or imply consent. */ }
  return null;
}

export function saveAnalyticsConsent(statistics, browser = window, doc = document, now = Date.now()) {
  try {
    browser.localStorage.setItem(GA_CONSENT_KEY, JSON.stringify({
      version: 1, statistics: statistics === true, expiresAt: now + LIFETIME,
    }));
  } catch { /* A choice still applies to this page when storage is blocked. */ }
  // The Google Ads module reads this before it queues `js`: the first page view is sent with the
  // consent state of that moment, so the statistics choice must be visible before the tag starts.
  doc.documentElement.dataset.statisticsPreference = statistics === true ? 'accept' : 'reject';
  doc.dispatchEvent(new browser.CustomEvent(GA_CONSENT_EVENT, { detail: { statistics: statistics === true } }));
}

// The page address is never rewritten here: a global gtag('set') would also change what the Google Ads
// tag receives, and the automatic page view ignores anything set after `js`. The form pre-selections
// (?trattamento=, ?motivo=, ?sede=) and the ad click identifiers are removed by Analytics itself, before
// sending, with the stream setting "Oscurare i dati" (see docs/google-analytics.md).

// Called only after /api/booking has acknowledged this exact request. Nothing typed in the form is kept:
// only the kind of form and the page it was sent from, to count the request once on the thank-you page.
export function rememberAnalyticsLead({ requestId, kind, source }, browser = window, now = Date.now()) {
  try { browser.sessionStorage.removeItem(LEAD_KEY); } catch { /* Storage may be disabled. */ }
  if (!isAnalyticsHost(browser) || readAnalyticsConsent(browser, now) !== true || !UUID.test(requestId || '')) return;
  const formKind = typeof kind === 'string' && /^[a-z-]{1,40}$/.test(kind) ? kind : 'altro';
  const pageOrigin = typeof source === 'string' && /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(source) ? source : '';
  try {
    browser.sessionStorage.setItem(LEAD_KEY, JSON.stringify({ formKind, pageOrigin, createdAt: now }));
  } catch { /* Measurement failure must never prevent an accepted request's confirmation. */ }
}

function consumeAnalyticsLead(browser, now = Date.now()) {
  try {
    const receipt = JSON.parse(browser.sessionStorage.getItem(LEAD_KEY) || 'null');
    // Consume before sending: reload, back or a new consent event cannot count it twice.
    browser.sessionStorage.removeItem(LEAD_KEY);
    if (!receipt || !Number.isFinite(receipt.createdAt) || receipt.createdAt > now || now - receipt.createdAt > LEAD_TTL) return null;
    return receipt;
  } catch { return null; }
}

function contactClick(target) {
  const link = target?.closest?.('a[href]');
  const href = link?.getAttribute('href') || '';
  // The studio's own public numbers only: no visitor data is read from the link.
  if (/^tel:/i.test(href)) return { name: 'click_telefono', link_url: 'tel:' + href.replace(/[^+\d]/g, '').slice(0, 20) };
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return { name: 'click_whatsapp', link_url: 'https://wa.me/' };
  return null;
}

export function initGoogleAnalytics(browser = window, doc = document) {
  if (!isAnalyticsHost(browser) || initialized.has(doc)) return;
  initialized.add(doc);
  let configured = false, active = false, status = 'loading';
  const state = status => { doc.documentElement.dataset.analyticsStatus = status; };
  function gtag() { browser.dataLayer.push(arguments); }
  function ensureQueue() {
    browser.dataLayer = browser.dataLayer || [];
    if (browser.gtag) return;
    // The advertising module normally declares the denied defaults first; repeat them only if it did not.
    browser.gtag = gtag;
    browser.gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied',
      ad_personalization: 'denied', analytics_storage: 'denied',
    });
  }
  function clearCookies() {
    for (const name of ['_ga', '_ga_' + GA_MEASUREMENT_ID.slice(2)]) {
      for (const domain of ['', browser.location.hostname, '.' + browser.location.hostname.replace(/^www\./, '')]) {
        doc.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + (domain ? '; Domain=' + domain : '');
      }
    }
  }
  // A sent request is counted once, on the thank-you page, and only towards Analytics.
  function sendLead() {
    if (!active || !THANK_YOU_PATHS.has(browser.location.pathname)) return;
    const lead = consumeAnalyticsLead(browser);
    if (!lead) return;
    browser.gtag('event', 'generate_lead', {
      send_to: GA_MEASUREMENT_ID, form_kind: lead.formKind, page_origin: lead.pageOrigin,
    });
  }
  function apply(granted) {
    if (granted === true || granted === false) doc.documentElement.dataset.statisticsPreference = granted ? 'accept' : 'reject';
    if (granted !== true) {
      active = false;
      browser['ga-disable-' + GA_MEASUREMENT_ID] = true;
      if (configured) {
        browser.gtag('consent', 'update', { analytics_storage: 'denied' });
        state('stopped');
      } else state('off');
      clearCookies();
      return;
    }
    ensureQueue();
    browser['ga-disable-' + GA_MEASUREMENT_ID] = false;
    browser.gtag('consent', 'update', { analytics_storage: 'granted' });
    active = true;
    if (configured) { state(status); sendLead(); return; }
    configured = true;
    if (!Array.from(browser.dataLayer).some(entry => entry[0] === 'js')) browser.gtag('js', new Date());
    // No user identifiers, form values, or advertising signals are sent by this integration.
    browser.gtag('config', GA_MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = doc.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    script.addEventListener('load', () => { status = 'ready'; if (active) state(status); });
    script.addEventListener('error', () => { status = 'blocked'; if (active) state(status); });
    state(status);
    doc.head.append(script);
    sendLead();
  }
  // Calls and WhatsApp chats start outside the site: count the click, never the conversation.
  doc.addEventListener('click', event => {
    if (!active) return;
    const click = contactClick(event.target);
    if (!click) return;
    // send_to keeps these clicks out of the Google Ads tag when both tags are active.
    browser.gtag('event', click.name, { send_to: GA_MEASUREMENT_ID, link_url: click.link_url });
  });
  doc.addEventListener(GA_CONSENT_EVENT, event => apply(event.detail?.statistics === true));
  browser.addEventListener('storage', event => {
    if (event.key === GA_CONSENT_KEY || event.key === null) apply(readAnalyticsConsent(browser));
  });
  apply(readAnalyticsConsent(browser));
}
