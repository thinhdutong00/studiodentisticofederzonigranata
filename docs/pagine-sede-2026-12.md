# Pagine sede /modena/ e /reggio-emilia/ — dicembre 2026

Ramo `sedi-modena-reggio-emilia`, unito a `main` e online dal 04/12/2026. Obiettivo: più richieste dalle due pagine sede e più visibilità sulle ricerche "dentista + città", che oggi atterrano sulla home.

## File

- `src/data/officePages.ts`: testi, recapiti, domande frequenti, title e description, dati strutturati `Dentist` delle due sedi.
- `src/components/OfficePage.astro`: struttura e stile della pagina sede. `ContentPage.astro` la richiama per `/modena/` e `/reggio-emilia/`.
- `src/components/ContactForm.astro`: titolo, testo del pulsante e sede sono opzionali; senza parametri il modulo resta identico nelle altre pagine. Il tipo di richiesta resta `contact`, quindi il tracciamento delle conversioni non cambia.
- `src/pages/[requestPage].astro` (già `richiesta.astro`): `?sede=` viene applicato anche senza `?trattamento=`.
- Link verso le pagine sede: menu (gruppo Contatti), piè di pagina (colonna Informazioni e navigazione da cellulare), home e `/orari-e-sedi/` (riga "Studio di …" sotto l'elenco delle sedi). Nelle landing `LocationsSection` non mostra questi link.
- `tests/office-pages.test.mjs`.

## Schede Google

Link, coordinate, valutazione, numero di recensioni e le tre recensioni di ogni pagina vengono dalla scheda Google di quella sede, letta il 04/12/2026 (`google` e `reviews` in `officePages.ts`). Valutazione e numero di recensioni sono mostrati senza data; il mese di lettura resta solo nei dati (`checkedOn`): vanno riletti e aggiornati insieme. La valutazione non è marcata nei dati strutturati. La mappa incorporata usa l'indirizzo, perché con il nome dell'attività il segnaposto non compariva.

## Tasto fisso da cellulare

Sotto i 720 px la pagina mostra il tasto fisso delle pagine trattamento (`TreatmentStickyCta`) con "Prenota una visita": porta al modulo e si nasconde quando il modulo è in vista. Il pulsante WhatsApp sale sopra il tasto.

## Telefono

Le telefonate non si possono registrare nel foglio dei contatti: la sezione finale con il modulo non mostra il numero e non invita a chiamare. Il numero resta nel tasto in apertura, nella scheda dei recapiti e nella risposta sulle urgenze.

## Regola sui contenuti

Nelle pagine sede compaiono solo informazioni già pubblicate nel sito. Da chiedere allo studio prima di aggiungerle:

- chi visita in ciascuna sede e in quali giorni;
- trattamenti disponibili solo in una sede;
- indicazioni per arrivare e parcheggio;
- foto reali della sede di Reggio Emilia: oggi la pagina usa la foto dei dottori già presente in home.

## Foto

`/assets/chi-siamo/sede-modena-ambulatorio.webp` (107 KB) e `-800.webp` (38 KB) sostituiscono nella pagina sede il PNG da 2 MB, che resta in uso in `/chi-siamo/`.
