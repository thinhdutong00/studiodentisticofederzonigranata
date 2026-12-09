# IndexNow (Bing, Yahoo e altri motori)

Aggiunto il 09/12/2026. Yahoo in Italia usa i risultati di Bing: avvisare Bing copre anche Yahoo.

- Chiave: `2422a87f8039bca12440ccd8feee8ed4`, pubblicata in `public/2422a87f8039bca12440ccd8feee8ed4.txt` (è pubblica per definizione, non è un segreto). Se si cambia, aggiornare anche `INDEXNOW_KEY` in `scripts/indexnow.mjs`.
- `.github/workflows/indexnow.yml`: a ogni push su `main` aspetta che la pubblicazione di produzione di Vercel risulti riuscita (stati dei deployment GitHub), poi esegue `scripts/indexnow.mjs`, che legge la sitemap pubblica, confronta titolo, description e testo principale di ogni pagina con l'invio precedente (cache di GitHub Actions) e invia a IndexNow solo gli indirizzi cambiati. Senza cache (primo invio, o cache scaduta dopo 7 giorni senza uso) manda tutta la sitemap. Non usa l'evento `deployment_status`: con quello la cache non funziona.
- Invio manuale di tutta la sitemap: GitHub → Actions → IndexNow → Run workflow → «Invia tutti gli indirizzi».
- Prova locale senza inviare: `node scripts/indexnow.mjs --dry-run`.
- Bing Webmaster Tools mostra gli invii ricevuti nella sezione IndexNow.
