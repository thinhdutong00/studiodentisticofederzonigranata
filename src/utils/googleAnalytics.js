// Google Analytics 4 is separate from Google Ads and Clarity: neither choice is statistics consent.
// Basic consent mode: no Google Analytics script/network request before explicit consent.
export const GA_MEASUREMENT_ID = 'G-BQ5EWB6B8M';
export const GA_CONSENT_KEY = 'fg-ga-consent-v1';
export const GA_CONSENT_EVENT = 'fg-ga-preference';
const LIFETIME = 180 * 24 * 60 * 60 * 1000;
const HOSTS = new Set(['studiodentisticofederzonigranata.it', 'www.studiodentisticofederzonigranata.it']);
const CAMPAIGN_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content', 'gad_source', 'gad_campaignid'];
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid'];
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
  doc.dispatchEvent(new browser.CustomEvent(GA_CONSENT_EVENT, { detail: { statistics: statistics === true } }));
}

// Form pre-selections (?trattamento=, ?motivo=, ?sede=) and any other query value never reach
// Analytics: only campaign parameters survive. Ad click identifiers pass only with the separate
// advertising consent; without it the visit is still labelled as paid search, with no identifier.
export function measurementUrl(href, adsGranted = false) {
  let url;
  try { url = new URL(href); } catch { return ''; }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
  const kept = new URLSearchParams();
  for (const name of CAMPAIGN_PARAMS) {
    const value = url.searchParams.get(name);
    if (value) kept.set(name, value.slice(0, 150));
  }
  const clickId = CLICK_IDS.find(name => url.searchParams.get(name));
  if (clickId && adsGranted) kept.set(clickId, url.searchParams.get(clickId).slice(0, 300));
  else if (clickId && !kept.has('utm_source')) { kept.set('utm_source', 'google'); kept.set('utm_medium', 'cpc'); }
  const query = kept.toString();
  return url.origin + url.pathname + (query ? '?' + query : '');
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
  const adsGranted = () => doc.documentElement.dataset.cookiePreference === 'accept';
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
  // gtag.js ignores page_location inside config, and its automatic page view ignores the global
  // value too: the cleaned address is set globally for later events and the page view is sent by hand.
  function cleanLocation() {
    const referrer = measurementUrl(doc.referrer || '');
    return {
      page_location: measurementUrl(browser.location.href, adsGranted()),
      ...(referrer ? { page_referrer: referrer } : {}),
    };
  }
  function setLocation() { browser.gtag('set', cleanLocation()); }
  function apply(granted) {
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
    if (configured) { state(status); return; }
    configured = true;
    if (!Array.from(browser.dataLayer).some(entry => entry[0] === 'js')) browser.gtag('js', new Date());
    setLocation();
    // No user identifiers, form values, or advertising signals are sent by this integration.
    browser.gtag('config', GA_MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: false,
    });
    browser.gtag('event', 'page_view', { ...cleanLocation(), send_to: GA_MEASUREMENT_ID });
    const script = doc.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    script.addEventListener('load', () => { status = 'ready'; if (active) state(status); });
    script.addEventListener('error', () => { status = 'blocked'; if (active) state(status); });
    state(status);
    doc.head.append(script);
  }
  // Calls and WhatsApp chats start outside the site: count the click, never the conversation.
  doc.addEventListener('click', event => {
    if (!active) return;
    const click = contactClick(event.target);
    if (!click) return;
    // send_to keeps these events out of the Google Ads tag when both are active.
    browser.gtag('event', click.name, { link_url: click.link_url, send_to: GA_MEASUREMENT_ID });
  });
  // A later advertising choice decides whether the ad click identifier may be included; the
  // capture phase runs this before the advertising module reacts to the same choice.
  doc.addEventListener('fg-cookie-preference', () => { if (active) setLocation(); }, true);
  doc.addEventListener(GA_CONSENT_EVENT, event => apply(event.detail?.statistics === true));
  browser.addEventListener('storage', event => {
    if (event.key === GA_CONSENT_KEY || event.key === null) apply(readAnalyticsConsent(browser));
  });
  apply(readAnalyticsConsent(browser));
}
