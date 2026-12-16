/**
 * Dati di Search Console nel foglio delle richieste dello studio.
 *
 * Scrive nel foglio «Federzoni Granata Thinh leads» tre schede, riscritte ogni
 * mattina verso le 6:
 *   - «Search Console - Giorni»: una riga per giorno con clic e impressioni su Google.
 *   - «Search Console - Ricerche»: le ricerche su Google che hanno mostrato il sito
 *     negli ultimi 28 giorni disponibili.
 *   - «Search Console - Pagine»: le pagine del sito su Google negli stessi giorni.
 * La scheda «Riepilogo» somma per mese clic e impressioni accanto alle richieste.
 *
 * Progetto Apps Script autonomo, separato da quelli delle richieste, di Analytics e
 * della scheda Google: non tocca le altre schede.
 *
 * Installazione (una volta):
 *   1. Impostazioni progetto > Progetto Google Cloud > numero del progetto
 *      «Federzoni Granata Scheda» (federzoni-granata-scheda), con la Google Search
 *      Console API attiva: nel progetto predefinito di Apps Script non si può attivare.
 *   2. Premere «Esegui» (funzione aggiornaSearchConsole) e autorizzare con l'account
 *      che vede la proprietà Search Console e può modificare il foglio.
 * La prima esecuzione crea anche l'aggiornamento automatico di ogni mattina.
 */
const SC_SPREADSHEET_ID_ = '1-0s-b13ufN6YzF9sEjz4BKDP0kvXPT_SLMLkx4IsXUU';
const SC_SITE_ = 'sc-domain:studiodentisticofederzonigranata.it';
const SC_SITE_ORIGIN_ = 'https://studiodentisticofederzonigranata.it';
const SC_TIME_ZONE_ = 'Europe/Rome';
// Primo mese del Riepilogo.
const SC_START_ = { year: 2026, month: 9, day: 1 };
// Search Console pubblica i dati con 2-3 giorni di ritardo.
const SC_DELAY_DAYS_ = 3;
const SC_TOP_DAYS_ = 28;
const SC_TOP_QUERIES_ = 250;
const SC_TOP_PAGES_ = 100;

const SC_SHEETS_ = Object.freeze({
  days: {
    name: 'Search Console - Giorni',
    headers: ['Data', 'Clic da Google', 'Impressioni su Google', 'CTR', 'Posizione media'],
    formats: ['dd/mm/yyyy', '0', '0', '0.0%', '0.0'],
  },
  queries: {
    name: 'Search Console - Ricerche',
    headers: ['Ricerca su Google', 'Clic', 'Impressioni', 'CTR', 'Posizione media'],
    formats: ['@', '0', '0', '0.0%', '0.0'],
  },
  pages: {
    name: 'Search Console - Pagine',
    headers: ['Pagina', 'Clic', 'Impressioni', 'CTR', 'Posizione media'],
    formats: ['@', '0', '0', '0.0%', '0.0'],
  },
});

/** Aggiorna le tre schede e attiva l'aggiornamento di ogni mattina. */
function aggiornaSearchConsole() {
  assicuraAggiornamentoGiornaliero_();
  const spreadsheet = SpreadsheetApp.openById(SC_SPREADSHEET_ID_);
  const lastDay = addDays_(startOfToday_(), -SC_DELAY_DAYS_);
  const start = dateFrom_(SC_START_);

  const days = searchConsoleQuery_({
    startDate: isoDate_(start),
    endDate: isoDate_(lastDay),
    dimensions: ['date'],
    rowLimit: 25000,
  });
  const byDay = {};
  days.forEach((row) => { byDay[row.keys[0]] = row; });
  const dailyRows = [];
  for (let date = new Date(start.getTime()); date <= lastDay; date = addDays_(date, 1)) {
    const row = byDay[isoDate_(date)];
    dailyRows.push(row
      ? [new Date(date.getTime()), row.clicks, row.impressions, row.ctr, row.position]
      : [new Date(date.getTime()), 0, 0, '', '']);
  }
  writeTable_(spreadsheet, SC_SHEETS_.days, dailyRows.reverse(),
    'Fonte: Google Search Console, proprietà di dominio studiodentisticofederzonigranata.it. Google pubblica i dati con 2-3 giorni ' +
    'di ritardo: la prima riga, la più recente, è di ' + SC_DELAY_DAYS_ + ' giorni fa. La posizione media è vuota nei giorni senza impressioni.');

  const topStart = addDays_(lastDay, -(SC_TOP_DAYS_ - 1));
  const range = { startDate: isoDate_(topStart), endDate: isoDate_(lastDay) };
  const period = Utilities.formatDate(topStart, SC_TIME_ZONE_, 'dd/MM/yyyy') + ' - ' +
    Utilities.formatDate(lastDay, SC_TIME_ZONE_, 'dd/MM/yyyy');

  const queries = topRows_(searchConsoleQuery_(Object.assign({ dimensions: ['query'], rowLimit: 25000 }, range)), SC_TOP_QUERIES_);
  writeTable_(spreadsheet, SC_SHEETS_.queries,
    queries.map((row) => [row.keys[0], row.clicks, row.impressions, row.ctr, row.position]),
    'Fonte: Google Search Console. Ricerche su Google che hanno mostrato il sito dal ' + period +
    ', ordinate per clic e poi per impressioni. Google non mostra le ricerche fatte da pochissime persone.');

  const pages = topRows_(searchConsoleQuery_(Object.assign({ dimensions: ['page'], rowLimit: 25000 }, range)), SC_TOP_PAGES_);
  // Le pagine del sito restano come percorso; gli altri indirizzi (con www, http
  // o di altri sottodomini) restano interi per distinguerli.
  writeTable_(spreadsheet, SC_SHEETS_.pages,
    pages.map((row) => [row.keys[0].indexOf(SC_SITE_ORIGIN_ + '/') === 0 ? row.keys[0].slice(SC_SITE_ORIGIN_.length) : row.keys[0],
      row.clicks, row.impressions, row.ctr, row.position]),
    'Fonte: Google Search Console. Pagine del sito mostrate su Google dal ' + period +
    ', ordinate per clic e poi per impressioni. Gli indirizzi completi sono quelli con www, http o di altri sottodomini.');
}

/** Le righe con più clic e, a parità, con più impressioni. */
function topRows_(rows, limit) {
  return rows.slice()
    .sort((left, right) => (right.clicks - left.clicks) || (right.impressions - left.impressions))
    .slice(0, limit);
}

function searchConsoleQuery_(body) {
  const url = 'https://searchconsole.googleapis.com/webmasters/v3/sites/' +
    encodeURIComponent(SC_SITE_) + '/searchAnalytics/query';
  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify(Object.assign({ type: 'web', dataState: 'final' }, body)),
    muteHttpExceptions: true,
  });
  const status = response.getResponseCode();
  if (status !== 200) {
    throw new Error('Search Console ha risposto ' + status + ': ' + response.getContentText().slice(0, 300));
  }
  return JSON.parse(response.getContentText()).rows || [];
}

/** Riscrive la scheda: intestazioni, righe, formati e nota con l'ora dell'aggiornamento. */
function writeTable_(spreadsheet, config, rows, note) {
  let sheet = spreadsheet.getSheetByName(config.name);
  if (!sheet) sheet = spreadsheet.insertSheet(config.name);
  const width = config.headers.length;
  sheet.getRange(1, 1, 1, width).setValues([config.headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, width).clearContent();
  if (rows.length) {
    const range = sheet.getRange(2, 1, rows.length, width);
    range.setNumberFormats(rows.map(() => config.formats));
    range.setValues(rows);
  }
  sheet.getRange('A1').setNote(
    note + '\nLe righe vengono riscritte ogni mattina da uno script.' +
    '\nUltimo aggiornamento: ' + Utilities.formatDate(new Date(), SC_TIME_ZONE_, 'dd/MM/yyyy HH:mm') + '.'
  );
}

/** Crea l'aggiornamento automatico delle 6 se non c'è già (uno solo, anche dopo più esecuzioni). */
function assicuraAggiornamentoGiornaliero_() {
  const exists = ScriptApp.getProjectTriggers()
    .some((trigger) => trigger.getHandlerFunction() === 'aggiornaSearchConsole');
  if (!exists) {
    ScriptApp.newTrigger('aggiornaSearchConsole').timeBased().everyDays(1).atHour(6).inTimezone(SC_TIME_ZONE_).create();
  }
}

function startOfToday_() {
  const parts = Utilities.formatDate(new Date(), SC_TIME_ZONE_, 'yyyy-MM-dd').split('-').map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function dateFrom_(value) {
  return new Date(value.year, value.month - 1, value.day);
}

function addDays_(date, days) {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

function isoDate_(date) {
  return Utilities.formatDate(date, SC_TIME_ZONE_, 'yyyy-MM-dd');
}
