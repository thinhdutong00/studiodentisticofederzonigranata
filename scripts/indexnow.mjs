// Avvisa Bing (e gli altri motori che usano IndexNow, come Yandex e Seznam) delle pagine cambiate.
// Uso: node scripts/indexnow.mjs [--all] [--dry-run]
//   --all      invia tutti gli indirizzi della sitemap
//   --dry-run  calcola gli indirizzi cambiati senza inviarli
// Confronta titolo, description e testo principale di ogni pagina con l'ultimo invio
// (salvato in .indexnow-cache/fingerprints.json): i nomi dei file di script, che cambiano
// a ogni pubblicazione, non contano.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

export const SITE = 'https://studiodentisticofederzonigranata.it';
export const INDEXNOW_KEY = '2422a87f8039bca12440ccd8feee8ed4';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const CACHE_FILE = '.indexnow-cache/fingerprints.json';

const decode = (text) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1].trim()));
}

export function pageFingerprint(html) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const description = html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? '';
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? html;
  const text = main
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return createHash('sha256').update(decode(`${title}\n${description}\n${text}`)).digest('hex');
}

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'IndexNow-check (studiodentisticofederzonigranata.it)' } });
  if (!response.ok) throw new Error(`${url} ha risposto ${response.status}`);
  return response.text();
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const sendAll = args.has('--all');
  const dryRun = args.has('--dry-run');

  const urls = sitemapUrls(await fetchText(`${SITE}/sitemap.xml`));
  if (!urls.length) throw new Error('Sitemap vuota');

  let previous = {};
  try {
    previous = JSON.parse(await readFile(CACHE_FILE, 'utf8'));
  } catch {
    previous = {};
  }
  const firstRun = Object.keys(previous).length === 0;

  const current = {};
  const queue = [...urls];
  const workers = Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      try {
        current[url] = pageFingerprint(await fetchText(url));
      } catch (error) {
        console.warn(`Saltata: ${error.message}`);
      }
    }
  });
  await Promise.all(workers);

  const changed = urls.filter((url) => current[url] && (sendAll || firstRun || previous[url] !== current[url]));
  console.log(`${urls.length} indirizzi in sitemap, ${changed.length} da inviare${firstRun ? ' (primo invio)' : ''}.`);
  changed.forEach((url) => console.log(`  ${url}`));

  if (changed.length && !dryRun) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(SITE).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
        urlList: changed,
      }),
    });
    console.log(`IndexNow: ${response.status} ${response.statusText}`);
    if (![200, 202].includes(response.status)) {
      console.log(await response.text());
      process.exit(1);
    }
  }

  if (!dryRun) {
    await mkdir('.indexnow-cache', { recursive: true });
    await writeFile(CACHE_FILE, JSON.stringify({ ...previous, ...current }, null, 2));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
