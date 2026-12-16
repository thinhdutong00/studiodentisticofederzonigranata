# Search Console nel foglio delle richieste

Lo script `integrations/google-apps-script/search-console-riepilogo.gs` (manifest `search-console-riepilogo.appsscript.json`) scrive ogni mattina verso le 6 nel foglio **Federzoni Granata Thinh leads**:

| Scheda | Contenuto |
| --- | --- |
| Search Console - Giorni | una riga per giorno dal 01/09/2026, la più recente in alto: clic da Google, impressioni, CTR, posizione media |
| Search Console - Ricerche | le 250 ricerche su Google con più clic (e poi più impressioni) negli ultimi 28 giorni disponibili |
| Search Console - Pagine | le 100 pagine con più clic negli stessi giorni |

Nel **Riepilogo** le colonne «Clic da Google» e «Impressioni su Google» sommano per mese la scheda dei giorni.

Fonte: proprietà di dominio `sc-domain:studiodentisticofederzonigranata.it`. Google pubblica i dati con 2-3 giorni di ritardo, quindi le schede si fermano a tre giorni prima. Nella scheda delle pagine quelle del sito sono scritte come percorso; gli indirizzi con www, http o di altri sottodomini restano interi.

Installazione (16/12/2026): progetto Apps Script autonomo «Federzoni Granata - Search Console nel foglio richieste» nel Drive di thinh.dutong00@gmail.com. La Search Console API non si può attivare nel progetto Cloud predefinito di Apps Script: lo script usa il progetto Google Cloud **Federzoni Granata Scheda** (`federzoni-granata-scheda`, numero 155949746083), lo stesso della scheda Google, con la Google Search Console API attiva e la schermata di consenso «In produzione». Per aggiornare il codice: incollare il file nell'editor, salvare ed eseguire `aggiornaSearchConsole`.
