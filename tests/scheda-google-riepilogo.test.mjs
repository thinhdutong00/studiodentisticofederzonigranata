import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../integrations/google-apps-script/scheda-google-riepilogo.gs', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../integrations/google-apps-script/scheda-google-riepilogo.appsscript.json', import.meta.url), 'utf8'));
const plain = (value) => JSON.parse(JSON.stringify(value));

const pad = (value) => String(value).padStart(2, '0');
const Utilities = {
  formatDate(date, _timeZone, pattern) {
    const parts = { yyyy: date.getFullYear(), MM: pad(date.getMonth() + 1), dd: pad(date.getDate()), HH: pad(date.getHours()), mm: pad(date.getMinutes()) };
    return pattern.replace(/yyyy|MM|dd|HH|mm/g, (token) => parts[token]);
  },
};

const series = (metric, values) => ({
  dailyMetric: metric,
  timeSeries: { datedValues: values.map(([year, month, day, value]) => ({ date: { year, month, day }, ...(value === undefined ? {} : { value: String(value) }) })) },
});

function run({ now, body, status = 200, lastRow = 1 }) {
  const calls = { urls: [], cleared: null, written: null, note: null, triggers: [] };
  const sheet = {
    getLastRow: () => lastRow,
    getRange(a, b, c, d) {
      if (a === 'A1') return { setNote: (note) => { calls.note = note; } };
      return {
        clearContent: () => { calls.cleared = [a, b, c, d]; },
        setValues: (values) => { calls.written = { at: [a, b, c, d], values }; },
      };
    },
  };
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
  }
  const context = {
    Date: FakeDate,
    Utilities,
    UrlFetchApp: { fetch(url, options) {
      calls.urls.push({ url, auth: options.headers.Authorization });
      return { getResponseCode: () => status, getContentText: () => JSON.stringify(body) };
    } },
    SpreadsheetApp: { openById: (id) => { calls.spreadsheetId = id; return { getSheetByName: (name) => (name === 'Scheda Google' ? sheet : null) }; } },
    ScriptApp: {
      getOAuthToken: () => 'token-finto',
      getProjectTriggers: () => calls.triggers.map((item) => ({ getHandlerFunction: () => item.name })),
      newTrigger: (name) => {
        const item = { name };
        const trigger = { timeBased: () => trigger, everyDays: () => trigger, atHour: (h) => { item.hour = h; return trigger; }, inTimezone: () => trigger, create: () => { calls.triggers.push(item); return trigger; } };
        return trigger;
      },
    },
  };
  runInNewContext(`${source}\n;globalThis.api = { aggiornaSchedaGoogle };`, context);
  return { api: context.api, calls };
}

test('somma Ricerca e Maps (desktop e mobile), scrive una riga per giorno e lascia fuori gli ultimi 3 giorni', () => {
  const { api, calls } = run({
    now: new Date(2026, 8, 6, 9, 0),
    lastRow: 4,
    body: { multiDailyMetricTimeSeries: [{ dailyMetricTimeSeries: [
      series('BUSINESS_IMPRESSIONS_DESKTOP_SEARCH', [[2026, 9, 1, 4], [2026, 9, 2, 1]]),
      series('BUSINESS_IMPRESSIONS_MOBILE_SEARCH', [[2026, 9, 1, 5]]),
      series('BUSINESS_IMPRESSIONS_DESKTOP_MAPS', [[2026, 9, 1, 2]]),
      series('BUSINESS_IMPRESSIONS_MOBILE_MAPS', [[2026, 9, 1, 12], [2026, 9, 3]]),
      series('CALL_CLICKS', [[2026, 9, 1, 1]]),
      series('WEBSITE_CLICKS', [[2026, 9, 2, 3]]),
      series('BUSINESS_DIRECTION_REQUESTS', [[2026, 9, 3, 2]]),
    ] }] },
  });
  api.aggiornaSchedaGoogle();
  assert.equal(calls.spreadsheetId, '1-0s-b13ufN6YzF9sEjz4BKDP0kvXPT_SLMLkx4IsXUU');
  assert.equal(calls.urls.length, 1, 'solo Modena ha un ID di scheda');
  const url = calls.urls[0].url;
  assert.ok(url.startsWith('https://businessprofileperformance.googleapis.com/v1/locations/16105175965675392481:fetchMultiDailyMetricsTimeSeries?'));
  assert.ok(url.includes('dailyMetrics=CALL_CLICKS') && url.includes('dailyMetrics=BUSINESS_DIRECTION_REQUESTS'));
  assert.ok(url.includes('dailyRange.startDate.year=2026&dailyRange.startDate.month=9&dailyRange.startDate.day=1'));
  assert.ok(url.includes('dailyRange.endDate.year=2026&dailyRange.endDate.month=9&dailyRange.endDate.day=3'));
  assert.equal(calls.urls[0].auth, 'Bearer token-finto');
  assert.deepEqual(plain(calls.cleared), [2, 1, 3, 7]);
  const values = calls.written.values.map(([date, ...rest]) => [Utilities.formatDate(date, '', 'dd/MM/yyyy'), ...rest]);
  assert.deepEqual(plain(values), [
    ['01/09/2026', 'Modena', 9, 14, 1, 0, 0],
    ['02/09/2026', 'Modena', 1, 0, 0, 3, 0],
    ['03/09/2026', 'Modena', 0, 0, 0, 0, 2],
  ]);
  assert.match(calls.note, /Ultimo aggiornamento: 06\/09\/2026 09:00\./);
  assert.deepEqual(plain(calls.triggers), [{ name: 'aggiornaSchedaGoogle', hour: 7 }]);
});

test('un errore dell’API ferma lo script senza cancellare le righe', () => {
  const { api, calls } = run({ now: new Date(2026, 11, 5, 9, 0), status: 403, body: { error: { message: 'quota 0' } } });
  assert.throws(() => api.aggiornaSchedaGoogle(), /risposta 403/);
  assert.equal(calls.cleared, null);
  assert.equal(calls.written, null);
});

test('il manifest chiede i permessi per fogli, schede Google, chiamate esterne e attivatori', () => {
  assert.equal(manifest.timeZone, 'Europe/Rome');
  assert.deepEqual(manifest.oauthScopes, [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/business.manage',
    'https://www.googleapis.com/auth/script.external_request',
    'https://www.googleapis.com/auth/script.scriptapp',
  ]);
});
