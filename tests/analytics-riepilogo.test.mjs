import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../integrations/google-apps-script/analytics-riepilogo.gs', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../integrations/google-apps-script/analytics-riepilogo.appsscript.json', import.meta.url), 'utf8'));

// In Apps Script il fuso del progetto è Europe/Rome, uguale a quello usato nello script:
// qui basta formattare con l'ora locale del processo.
const pad = (value) => String(value).padStart(2, '0');
const Utilities = {
  formatDate(date, _timeZone, pattern) {
    const parts = { yyyy: date.getFullYear(), MM: pad(date.getMonth() + 1), dd: pad(date.getDate()), HH: pad(date.getHours()), mm: pad(date.getMinutes()) };
    return pattern.replace(/yyyy|MM|dd|HH|mm/g, (token) => parts[token]);
  },
};

function run({ now, sessions, events, lastRow = 1 }) {
  const calls = { reports: [], cleared: null, written: null, note: null, triggers: [] };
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
    AnalyticsData: { Properties: { runReport(request, property) {
      calls.reports.push({ request, property });
      return request.dimensions.length === 1 ? { rows: sessions } : { rows: events };
    } } },
    SpreadsheetApp: { openById: (id) => { calls.spreadsheetId = id; return { getSheetByName: (name) => (name === 'Dati Analytics' ? sheet : null) }; } },
    ScriptApp: {
      getProjectTriggers: () => calls.triggers.map((item) => ({ getHandlerFunction: () => item.name })),
      newTrigger: (name) => {
        const item = { name };
        const trigger = { timeBased: () => trigger, everyDays: () => trigger, atHour: (h) => { item.hour = h; return trigger; }, inTimezone: () => trigger, create: () => { calls.triggers.push(item); return trigger; } };
        return trigger;
      },
    },
  };
  runInNewContext(`${source}\n;globalThis.api = { aggiornaDatiAnalytics };`, context);
  return { api: context.api, calls };
}

const row = (values, metric) => ({ dimensionValues: values.map((value) => ({ value })), metricValues: [{ value: String(metric) }] });

test('scrive una riga per giorno dal 2 dicembre a ieri, con zeri nei giorni vuoti', () => {
  const { api, calls } = run({
    now: new Date(2026, 11, 5, 9, 30),
    sessions: [row(['20261202'], 12), row(['20261204'], 7)],
    events: [row(['20261202', 'click_telefono'], 2), row(['20261204', 'click_whatsapp'], 1), row(['20261204', 'click_telefono'], 3)],
    lastRow: 5,
  });
  api.aggiornaDatiAnalytics();
  assert.equal(calls.spreadsheetId, '1-0s-b13ufN6YzF9sEjz4BKDP0kvXPT_SLMLkx4IsXUU');
  assert.equal(calls.reports[0].property, 'properties/566722527');
  assert.deepEqual(JSON.parse(JSON.stringify(calls.reports[0].request.dateRanges)), [{ startDate: '2026-12-02', endDate: '2026-12-04' }]);
  assert.deepEqual(JSON.parse(JSON.stringify(calls.reports[1].request.dimensionFilter.filter.inListFilter.values)), ['click_telefono', 'click_whatsapp']);
  assert.deepEqual(JSON.parse(JSON.stringify(calls.cleared)), [2, 1, 4, 4]);
  assert.deepEqual(JSON.parse(JSON.stringify(calls.written.at)), [2, 1, 3, 4]);
  const values = calls.written.values.map(([date, ...rest]) => [Utilities.formatDate(date, '', 'dd/MM/yyyy'), ...rest]);
  assert.deepEqual(JSON.parse(JSON.stringify(values)), [['02/12/2026', 12, 2, 0], ['03/12/2026', 0, 0, 0], ['04/12/2026', 7, 3, 1]]);
  assert.match(calls.note, /Ultimo aggiornamento: 05\/12\/2026 09:30\./);
});

test('prima del 3 dicembre non scrive nulla, ma attiva comunque l’aggiornamento', () => {
  const { api, calls } = run({ now: new Date(2026, 11, 2, 8, 0), sessions: [], events: [] });
  api.aggiornaDatiAnalytics();
  assert.equal(calls.reports.length, 0);
  assert.equal(calls.written, null);
  assert.equal(calls.triggers.length, 1);
});

test('la prima esecuzione crea l’aggiornamento delle 6, le successive non lo duplicano', () => {
  const { api, calls } = run({ now: new Date(2026, 11, 5, 9, 30), sessions: [], events: [] });
  api.aggiornaDatiAnalytics();
  api.aggiornaDatiAnalytics();
  assert.deepEqual(JSON.parse(JSON.stringify(calls.triggers)), [{ name: 'aggiornaDatiAnalytics', hour: 6 }]);
  assert.equal(calls.reports.length, 4);
});

test('il manifest abilita Analytics Data e chiede solo i permessi necessari', () => {
  assert.equal(manifest.timeZone, 'Europe/Rome');
  assert.deepEqual(manifest.dependencies.enabledAdvancedServices.map((service) => service.userSymbol), ['AnalyticsData']);
  assert.deepEqual(manifest.oauthScopes, [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/analytics.readonly',
    'https://www.googleapis.com/auth/script.scriptapp',
  ]);
});
