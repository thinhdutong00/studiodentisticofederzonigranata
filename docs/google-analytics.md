# Google Analytics 4 sul sito dello studio

Proprietà: Studio Dentistico Federzoni Granata (account Analytics MAGO DIGITAL, creata il 2 dicembre 2026). Stream web: Sito web Federzoni Granata, ID stream 16464635325, ID misurazione `G-BQ5EWB6B8M`. Categoria di settore: Salute. Misurazione avanzata attiva con le impostazioni predefinite.

La raccolta è limitata agli host di produzione e parte solo dopo il consenso alla categoria «Statistiche di visita (Google Analytics)» del banner. Il consenso è distinto da Google Ads e da Microsoft Clarity: le scelte precedenti non autorizzano le statistiche, quindi il banner viene riproposto una volta a chi aveva già scelto. Prima del consenso o dopo il rifiuto il tag non viene caricato (consent mode di base).

Cosa viene inviato: visualizzazioni di pagina ed eventi della misurazione avanzata, più due eventi propri, `click_telefono` e `click_whatsapp`, con il solo indirizzo del collegamento (i numeri pubblici dello studio). Dall’indirizzo della pagina e dal referrer vengono tolti tutti i parametri tranne quelli di campagna (`utm_*`, `gad_source`, `gad_campaignid`): `trattamento`, `motivo` e `sede` non raggiungono Analytics. `gclid`, `gbraid` e `wbraid` passano solo con il consenso pubblicitario; senza, la visita è etichettata `google / cpc` senza identificatore. Google signals e i segnali di personalizzazione degli annunci sono disattivati. Moduli, risposte dei questionari e recapiti non sono trasmessi.

Alla revoca: `analytics_storage` torna negato, la proprietà viene disabilitata nel browser e i cookie `_ga` e `_ga_BQ5EWB6B8M` vengono cancellati. La scelta è ricordata per 180 giorni.

Le richieste inviate si leggono in Analytics come visualizzazioni di `/thank-you-page/`. Il conteggio di riferimento delle richieste resta il CRM su Google Sheets, che non dipende dai cookie.

File: `src/utils/googleAnalytics.js`, `src/components/CookieBanner.astro`, testo delle policy in `src/data/site.ts`. Il modulo Google Ads non imposta più `analytics_storage` negli aggiornamenti del consenso.

Validazione: `tests/google-analytics.test.mjs` (caricamento condizionato, separazione dei consensi, pulizia degli indirizzi, eventi di contatto, revoca, host esclusi) e test esistenti di Google Ads, Clarity e moduli.
