/**
 * Dati di Google Analytics nel foglio delle richieste dello studio.
 *
 * Scrive nella scheda «Dati Analytics» del foglio «Federzoni Granata Thinh leads»
 * una riga per giorno con visite al sito, clic sul numero di telefono e clic su
 * WhatsApp. La scheda «Riepilogo» li somma per mese accanto alle richieste.
 *
 * È un progetto Apps Script autonomo, separato da quello che riceve le richieste
 * del sito (booking-crm.gs): non tocca la scheda «Richieste dal sito».
 *
 * Installazione (una volta):
 *   1. Servizi > aggiungi «Google Analytics Data API» con identificatore AnalyticsData.
 *   2. Premi «Esegui» (funzione aggiornaDatiAnalytics) e autorizza con l'account che
 *      vede la proprietà Analytics dello studio e può modificare il foglio.
 * La prima esecuzione crea anche l'aggiornamento automatico: da quel momento la
 * scheda si aggiorna ogni mattina verso le 6.
 */
const GA_SPREADSHEET_ID_ = '1-0s-b13ufN6YzF9sEjz4BKDP0kvXPT_SLMLkx4IsXUU';
const GA_SHEET_NAME_ = 'Dati Analytics';
const GA_PROPERTY_ = 'properties/566722527';
const GA_TIME_ZONE_ = 'Europe/Rome';
// Analytics è attivo sul sito dal 2 dicembre 2026: prima non ci sono dati.
const GA_START_ = { year: 2026, month: 12, day: 2 };
// Posizione di ogni valore nella riga: [visite, clic telefono, clic WhatsApp].
const GA_EVENT_COLUMNS_ = Object.freeze({ click_telefono: 1, click_whatsapp: 2 });
const GA_SHEET_NOTE_ =
  'Fonte: Google Analytics 4, proprietà 566722527 (Studio Dentistico Federzoni Granata), dati dal 2 dicembre 2026. ' +
  'Le righe vengono riscritte ogni mattina da uno script. Analytics conta solo i visitatori che accettano le statistiche ' +
  'nel banner dei cookie: i numeri sono inferiori alle visite reali.';

/** Riscrive tutte le righe, dal 2 dicembre 2026 a ieri, e attiva l'aggiornamento di ogni mattina. */
function aggiornaDatiAnalytics() {
  assicuraAggiornamentoGiornaliero_();
  const start = new Date(GA_START_.year, GA_START_.month - 1, GA_START_.day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today.getTime());
  yesterday.setDate(yesterday.getDate() - 1);
  if (yesterday < start) return;

  const dateRanges = [{ startDate: gaDate_(start), endDate: gaDate_(yesterday) }];
  const byDay = {};
  const day_ = (key) => byDay[key] || (byDay[key] = [0, 0, 0]);

  const sessions = AnalyticsData.Properties.runReport({
    dateRanges,
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'sessions' }],
    limit: 10000,
  }, GA_PROPERTY_);
  (sessions.rows || []).forEach((row) => {
    day_(row.dimensionValues[0].value)[0] = Number(row.metricValues[0].value) || 0;
  });

  const events = AnalyticsData.Properties.runReport({
    dateRanges,
    dimensions: [{ name: 'date' }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: {
      filter: { fieldName: 'eventName', inListFilter: { values: Object.keys(GA_EVENT_COLUMNS_) } },
    },
    limit: 10000,
  }, GA_PROPERTY_);
  (events.rows || []).forEach((row) => {
    const column = GA_EVENT_COLUMNS_[row.dimensionValues[1].value];
    if (column) day_(row.dimensionValues[0].value)[column] = Number(row.metricValues[0].value) || 0;
  });

  // Una riga per ogni giorno, anche quelli senza visite, così i mesi si sommano senza buchi.
  const rows = [];
  for (let date = new Date(start.getTime()); date <= yesterday; date.setDate(date.getDate() + 1)) {
    const key = Utilities.formatDate(date, GA_TIME_ZONE_, 'yyyyMMdd');
    rows.push([new Date(date.getTime())].concat(byDay[key] || [0, 0, 0]));
  }

  const sheet = SpreadsheetApp.openById(GA_SPREADSHEET_ID_).getSheetByName(GA_SHEET_NAME_);
  if (!sheet) throw new Error('Manca la scheda «' + GA_SHEET_NAME_ + '» nel foglio delle richieste.');
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, 4).clearContent();
  sheet.getRange(2, 1, rows.length, 4).setValues(rows);
  sheet.getRange('A1').setNote(
    GA_SHEET_NOTE_ + '\nUltimo aggiornamento: ' + Utilities.formatDate(new Date(), GA_TIME_ZONE_, 'dd/MM/yyyy HH:mm') + '.'
  );
}

/** Crea l'aggiornamento automatico delle 6 se non c'è già (uno solo, anche dopo più esecuzioni). */
function assicuraAggiornamentoGiornaliero_() {
  const exists = ScriptApp.getProjectTriggers()
    .some((trigger) => trigger.getHandlerFunction() === 'aggiornaDatiAnalytics');
  if (!exists) {
    ScriptApp.newTrigger('aggiornaDatiAnalytics').timeBased().everyDays(1).atHour(6).inTimezone(GA_TIME_ZONE_).create();
  }
}

function gaDate_(date) {
  return Utilities.formatDate(date, GA_TIME_ZONE_, 'yyyy-MM-dd');
}
