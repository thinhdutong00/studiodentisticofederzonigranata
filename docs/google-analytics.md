# Google Analytics 4 sul sito dello studio

Proprietà: Studio Dentistico Federzoni Granata (account Analytics MAGO DIGITAL, creata il 2 dicembre 2026). Stream web: Sito web Federzoni Granata, ID stream 16464635325, ID misurazione `G-BQ5EWB6B8M`. Categoria di settore: Salute. Misurazione avanzata attiva con le impostazioni predefinite.

La raccolta è limitata agli host di produzione e parte solo dopo il consenso alla categoria «Statistiche di visita (Google Analytics)» del banner. Il consenso è distinto da Google Ads e da Microsoft Clarity: le scelte precedenti non autorizzano le statistiche, quindi il banner viene riproposto una volta a chi aveva già scelto. Prima del consenso o dopo il rifiuto il tag non viene caricato (consent mode di base).

Cosa viene inviato: visualizzazioni di pagina ed eventi della misurazione avanzata, più tre eventi propri, tutti con `send_to` verso la sola proprietà Analytics:

- `click_telefono` e `click_whatsapp`, con il solo indirizzo del collegamento (i numeri pubblici dello studio). Contano il tocco, non la telefonata o la conversazione.
- `generate_lead`, una volta per ogni richiesta confermata dal server, sulla pagina di ringraziamento, con `form_kind` (tipo di modulo) e `page_origin` (pagina da cui è partito l'invio, senza parametri). Nessun dato del modulo.

Indirizzo della pagina (dal 04/12/2026): il codice non lo riscrive più. Un `gtag('set')` globale cambiava anche ciò che riceve il tag Google Ads, e la visualizzazione automatica ignora quanto impostato dopo `js`. L'oscuramento lo fa Analytics prima dell'invio: Amministrazione → Stream di dati → Sito web Federzoni Granata → Oscurare i dati → chiavi `trattamento`, `motivo`, `sede`, `gclid`, `gbraid`, `wbraid` (più le email). Se si aggiunge un nuovo parametro ai link dei moduli, va aggiunto anche lì. Con `gclid` oscurato Analytics riconosce il traffico a pagamento solo dai parametri `utm_*`: gli annunci devono averli nel modello di monitoraggio.

Ordine del consenso: la scelta sulle statistiche viene scritta in `data-statistics-preference` su `<html>` prima che il modulo Google Ads avvii il tag; il modulo Ads la ripete prima di `js` (senza deciderla), così la prima visualizzazione di pagina parte con le statistiche già consentite anche per chi sceglie «Accetta tutti».

Eventi chiave in Analytics: `click_telefono`, `click_whatsapp`, `generate_lead`. Google signals e i segnali di personalizzazione degli annunci sono disattivati. Moduli, risposte dei questionari e recapiti non sono trasmessi.

Alla revoca: `analytics_storage` torna negato, la proprietà viene disabilitata nel browser e i cookie `_ga` e `_ga_BQ5EWB6B8M` vengono cancellati. La scelta è ricordata per 180 giorni.

Le richieste inviate si leggono in Analytics come evento `generate_lead` (e come visualizzazioni di `/thank-you-page/`), solo per chi ha accettato le statistiche. Il conteggio di riferimento delle richieste resta il CRM su Google Sheets, che non dipende dai cookie.

File: `src/utils/googleAnalytics.js`, `src/components/CookieBanner.astro`, `src/utils/googleAds.js`, `src/utils/submitBooking.ts`, testo delle policy in `src/data/site.ts`.

Validazione: `tests/google-analytics.test.mjs` (caricamento condizionato, separazione dei consensi, nessuna riscrittura dell'indirizzo, eventi di contatto e di richiesta, revoca, host esclusi) e test esistenti di Google Ads, Clarity e moduli.
