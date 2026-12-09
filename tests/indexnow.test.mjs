import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { INDEXNOW_KEY, pageFingerprint, sitemapUrls } from '../scripts/indexnow.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('il file chiave IndexNow è nella cartella public e contiene la chiave', () => {
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);
  assert.equal(read(`public/${INDEXNOW_KEY}.txt`).trim(), INDEXNOW_KEY);
});

test("l'invio parte solo dopo le pubblicazioni di produzione riuscite", () => {
  const workflow = read('.github/workflows/indexnow.yml');
  assert.ok(workflow.includes('branches: [main]'));
  assert.ok(workflow.includes('select(.environment | startswith("Production"))'));
  assert.ok(workflow.includes('success)') && workflow.includes('skip=true'));
  assert.ok(workflow.includes('node scripts/indexnow.mjs'));
});

test('gli indirizzi della sitemap vengono letti', () => {
  const xml = '<urlset><url><loc>https://example.it/a/</loc></url><url><loc>https://example.it/b/?x=1&amp;y=2</loc></url></urlset>';
  assert.deepEqual(sitemapUrls(xml), ['https://example.it/a/', 'https://example.it/b/?x=1&y=2']);
});

test('cambiano solo titolo, description e testo: non i nomi dei file di script', () => {
  const page = (script, text) =>
    `<html><head><title>T</title><meta name="description" content="D"><script src="/_astro/${script}.js"></script></head><body><main><h1>${text}</h1><script>var a=1</script></main></body></html>`;
  assert.equal(pageFingerprint(page('a1', 'Ciao')), pageFingerprint(page('b2', 'Ciao')));
  assert.notEqual(pageFingerprint(page('a1', 'Ciao')), pageFingerprint(page('a1', 'Salve')));
});
