# Pagine sede /modena/ e /reggio-emilia/ — dicembre 2026

Ramo `sedi-modena-reggio-emilia`. Obiettivo: più richieste dalle due pagine sede e più visibilità sulle ricerche "dentista + città", che oggi atterrano sulla home.

## File

- `src/data/officePages.ts`: testi, recapiti, domande frequenti, title e description, dati strutturati `Dentist` delle due sedi.
- `src/components/OfficePage.astro`: struttura e stile della pagina sede. `ContentPage.astro` la richiama per `/modena/` e `/reggio-emilia/`.
- `src/components/ContactForm.astro`: titolo, testo del pulsante e sede sono opzionali; senza parametri il modulo resta identico nelle altre pagine. Il tipo di richiesta resta `contact`, quindi il tracciamento delle conversioni non cambia.
- `src/pages/richiesta.astro`: `?sede=` viene applicato anche senza `?trattamento=`.
- Link verso le pagine sede: menu (gruppo Contatti), piè di pagina (colonna Informazioni e navigazione da cellulare), home e `/orari-e-sedi/` (riga "Studio di …" sotto l'elenco delle sedi). Nelle landing `LocationsSection` non mostra questi link.
- `tests/office-pages.test.mjs`.

## Telefono

Le telefonate non si possono registrare nel foglio dei contatti: la sezione finale con il modulo non mostra il numero e non invita a chiamare. Il numero resta nel tasto in apertura, nella scheda dei recapiti e nella risposta sulle urgenze.

## Regola sui contenuti

Nelle pagine sede compaiono solo informazioni già pubblicate nel sito. Da chiedere allo studio prima di aggiungerle:

- chi visita in ciascuna sede e in quali giorni;
- trattamenti disponibili solo in una sede;
- indicazioni per arrivare e parcheggio;
- link alle due schede Google (mappa, recensioni della sede, coordinate per i dati strutturati);
- foto reali della sede di Reggio Emilia: oggi la pagina usa la foto dei dottori già presente in home.

## Foto

`/assets/chi-siamo/sede-modena-ambulatorio.webp` (107 KB) e `-800.webp` (38 KB) sostituiscono nella pagina sede il PNG da 2 MB, che resta in uso in `/chi-siamo/`.
