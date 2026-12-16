/**
 * Dati delle schede Google (Profilo dell'attività) nel foglio delle richieste dello studio.
 *
 * Scrive nella scheda «Scheda Google Modena» del foglio «Federzoni Granata Thinh leads» una riga
 * per giorno e per sede: visualizzazioni su Ricerca e su Maps, chiamate dalla scheda,
 * clic sul sito e richieste di indicazioni. La scheda «Riepilogo» le somma per mese.
 *
 * Progetto Apps Script separato da quello di Analytics: l'API delle schede si usa solo
 * da un progetto Google Cloud a cui Google ha dato l'accesso (Business Profile APIs).
 *
 * Installazione (una volta, dopo l'approvazione di Google):
 *   1. Impostazioni progetto > Progetto Google Cloud > numero del progetto approvato.
 *   2. Nel progetto Google Cloud: abilitare «Business Profile Performance API» e mettere
 *      la schermata di consenso OAuth «In produzione» (in prova l'autorizzazione scade
 *      dopo 7 giorni e l'aggiornamento automatico si fermerebbe).
 *   3. Premere «Esegui» (funzione aggiornaSchedaGoogle) e autorizzare con un account
 *      gestore delle schede delle sedi e del foglio.
 * La prima esecuzione crea anche l'aggiornamento automatico di ogni mattina verso le 7.
 */
const GBP_SPREADSHEET_ID_ = '1-0s-b13ufN6YzF9sEjz4BKDP0kvXPT_SLMLkx4IsXUU';
const GBP_SHEET_NAME_ = 'Scheda Google Modena';
const GBP_TIME_ZONE_ = 'Europe/Rome';
// Primo mese del Riepilogo.
const GBP_START_ = { year: 2026, month: 9, day: 1 };
// Google comunica i dati della scheda con 2-3 giorni di ritardo: gli ultimi giorni restano fuori
// finché non sono completi, poi vengono scritti negli aggiornamenti successivi.
const GBP_DELAY_DAYS_ = 3;
// ID delle schede (location). Reggio Emilia: da aggiungere quando l'account ne è gestore.
const GBP_LOCATIONS_ = Object.freeze([
  { sede: 'Modena', locationId: '16105175965675392481' },
  { sede: 'Reggio Emilia', locationId: '' },
]);
// Colonne della riga dopo Data e Sede.
const GBP_METRICS_ = Object.freeze({
  BUSINESS_IMPRESSIONS_DESKTOP_SEARCH: 0,
  BUSINESS_IMPRESSIONS_MOBILE_SEARCH: 0,
  BUSINESS_IMPRESSIONS_DESKTOP_MAPS: 1,
  BUSINESS_IMPRESSIONS_MOBILE_MAPS: 1,
  CALL_CLICKS: 2,
  WEBSITE_CLICKS: 3,
  BUSINESS_DIRECTION_REQUESTS: 4,
});
const GBP_SHEET_NOTE_ =
  "Fonte: Profilo dell'attività su Google (Business Profile Performance API), dati dal 1° settembre 2026. " +
  'Le righe vengono riscritte ogni mattina da uno script. Google comunica questi dati con 2-3 giorni di ritardo: ' +
  'gli ultimi giorni compaiono quando sono completi.';

/** Riscrive tutte le righe, dal 1° settembre 2026 a tre giorni fa, e attiva l'aggiornamento di ogni mattina. */
function aggiornaSchedaGoogle() {
  assicuraAggiornamentoSchedaGoogle_();
  const start = new Date(GBP_START_.year, GBP_START_.month - 1, GBP_START_.day);
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() - GBP_DELAY_DAYS_);
  if (end < start) return;

  const rows = [];
  GBP_LOCATIONS_.filter((location) => location.locationId).forEach((location) => {
    const byDay = leggiSchedaGoogle_(location.locationId, start, end);
    for (let date = new Date(start.getTime()); date <= end; date.setDate(date.getDate() + 1)) {
      const key = Utilities.formatDate(date, GBP_TIME_ZONE_, 'yyyy-MM-dd');
      rows.push([new Date(date.getTime()), location.sede].concat(byDay[key] || [0, 0, 0, 0, 0]));
    }
  });
  rows.sort((a, b) => a[0] - b[0] || String(a[1]).localeCompare(String(b[1])));

  const sheet = SpreadsheetApp.openById(GBP_SPREADSHEET_ID_).getSheetByName(GBP_SHEET_NAME_);
  if (!sheet) throw new Error('Manca la scheda «' + GBP_SHEET_NAME_ + '» nel foglio delle richieste.');
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, 7).clearContent();
  if (rows.length) sheet.getRange(2, 1, rows.length, 7).setValues(rows);
  sheet.getRange('A1').setNote(
    GBP_SHEET_NOTE_ + '\nUltimo aggiornamento: ' + Utilities.formatDate(new Date(), GBP_TIME_ZONE_, 'dd/MM/yyyy HH:mm') + '.'
  );
}

/** Restituisce { 'aaaa-mm-gg': [ricerca, maps, chiamate, clic sito, indicazioni] } per una scheda. */
function leggiSchedaGoogle_(locationId, start, end) {
  const params = Object.keys(GBP_METRICS_).map((metric) => 'dailyMetrics=' + metric);
  [['startDate', start], ['endDate', end]].forEach(([name, date]) => {
    params.push('dailyRange.' + name + '.year=' + date.getFullYear());
    params.push('dailyRange.' + name + '.month=' + (date.getMonth() + 1));
    params.push('dailyRange.' + name + '.day=' + date.getDate());
  });
  const url = 'https://businessprofileperformance.googleapis.com/v1/locations/' + locationId +
    ':fetchMultiDailyMetricsTimeSeries?' + params.join('&');
  const response = UrlFetchApp.fetch(url, {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  });
  if (response.getResponseCode() !== 200) {
    throw new Error('Scheda Google ' + locationId + ': risposta ' + response.getResponseCode() + ' ' + response.getContentText().slice(0, 300));
  }
  const byDay = {};
  const body = JSON.parse(response.getContentText());
  (body.multiDailyMetricTimeSeries || []).forEach((group) => {
    (group.dailyMetricTimeSeries || []).forEach((series) => {
      const column = GBP_METRICS_[series.dailyMetric];
      if (column === undefined) return;
      ((series.timeSeries && series.timeSeries.datedValues) || []).forEach((item) => {
        const d = item.date;
        const key = d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0');
        const values = byDay[key] || (byDay[key] = [0, 0, 0, 0, 0]);
        values[column] += Number(item.value || 0);
      });
    });
  });
  return byDay;
}

/** Crea l'aggiornamento automatico delle 7 se non c'è già (uno solo, anche dopo più esecuzioni). */
function assicuraAggiornamentoSchedaGoogle_() {
  const exists = ScriptApp.getProjectTriggers()
    .some((trigger) => trigger.getHandlerFunction() === 'aggiornaSchedaGoogle');
  if (!exists) {
    ScriptApp.newTrigger('aggiornaSchedaGoogle').timeBased().everyDays(1).atHour(7).inTimezone(GBP_TIME_ZONE_).create();
  }
}
