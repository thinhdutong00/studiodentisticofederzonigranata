import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const seoTitle = runInNewContext(`${stripTypeScriptTypes(read('src/utils/seoTitle.ts')).replace(/^export /gm, '')}\nseoTitle;`);
const brand = 'Studio Dentistico Federzoni Granata';

test('i title tengono il nome completo dello studio solo se restano entro 60 caratteri', () => {
  assert.equal(seoTitle('Casi clinici', brand), 'Casi clinici | Studio Dentistico Federzoni Granata');
  assert.equal(seoTitle('Urgenze dentali a Modena e Reggio Emilia', brand), 'Urgenze dentali a Modena e Reggio Emilia | Federzoni Granata');
  const long = 'Impianto dentale: cosa comprende il preventivo e da cosa dipende il costo';
  assert.equal(seoTitle(long, brand), long);
  for (const base of ['Igiene orale e prevenzione a Modena e Reggio Emilia', 'Parodontologia']) {
    const title = seoTitle(base, brand);
    assert.ok(title.startsWith(base) && (title.length <= 60 || title === base));
  }
  assert.ok(read('src/pages/guide-e-consigli/[guide].astro').includes('title={seoTitle(guide.seoTitle, site.name)}'));
  assert.ok(read('src/pages/[...slug].astro').includes('seoTitle(treatmentMarketing.seoTitle, site.name)'));
});

test('le description riscritte restano tra 80 e 160 caratteri', () => {
  const slug = read('src/pages/[...slug].astro');
  const template = slug.match(/`(Casi clinici di \$\{area\}[^`]+)`/)[1];
  for (const area of ['ortodonzia', 'endodonzia', 'estetica dentale', 'protesi', 'parodontologia', 'implantologia', 'conservativa']) {
    const length = template.replace('${area}', area).length;
    assert.ok(length >= 80 && length <= 160, `${area}: ${length}`);
  }
  const overrides = slug.slice(slug.indexOf('const seoOverrides'), slug.indexOf('const seoOverride = '));
  const descriptions = Array.from(overrides.matchAll(/description:\s*\n\s*'([^']+)'/g), (match) => match[1]);
  assert.equal(descriptions.length, 7);
  for (const description of descriptions) assert.ok(description.length >= 80 && description.length <= 160, `${description.length}: ${description}`);
});

test('un solo H1 in home e nella pagina FAQ; la sezione dei casi clinici resta H1 nella sua pagina', () => {
  const grid = read('src/components/ClinicalCasesOriginalGrid.astro');
  assert.ok(grid.includes("titleTag: TitleTag = 'h1'") && grid.includes('<TitleTag class="clinical-cases-main-title">'));
  assert.equal(grid.split('<h1').length - 1, 0);
  const home = read('src/components/ScrapedHome.astro');
  assert.ok(home.includes('<ClinicalCasesOriginalGrid titleTag="h2" />'));
  assert.equal(home.split('<h1').length - 1, 1);
  const content = read('src/components/ContentPage.astro');
  assert.ok(content.includes('<h1 id="faq-accordion-title">'));
  assert.ok(content.includes("'@type': 'FAQPage'"));
  assert.ok(read('src/pages/index.astro').includes("'@type': 'Organization'"));
});

test('pulizia: residui di WordPress, pagina di prova, accenti e reindirizzamenti', () => {
  const content = read('src/components/ContentPage.astro');
  for (const heading of ['Add comment Cancel reply', 'Recent Comments', 'Archives', 'Categories', 'Meta']) assert.ok(content.includes(`'${heading}'`));
  assert.doesNotMatch(content, /disponibilita |priorita |piu adatto|piu rapido|raccogliera|ricontattera|intensita /);
  assert.ok(read('src/data/publishedPages.ts').includes("page.path !== '/new-page/'"));
  const vercel = JSON.parse(read('vercel.json'));
  const redirect = (source) => vercel.redirects.find((item) => item.source === source);
  assert.equal(redirect('/new-page/').destination, '/implantologia-tradizionale-computer-guidata/');
  assert.equal(redirect('/dentista-modena-reggio-emilia').destination, '/');
  assert.ok(vercel.redirects.every((item) => item.permanent === true && !item.source.startsWith('/assets')));
  // The public vercel.app alias must send every path to the real domain, before any other rule.
  const [copy] = vercel.redirects;
  assert.deepEqual(copy.has, [{ type: 'host', value: 'studiodentisticofederzonigranata\\.vercel\\.app' }]);
  assert.equal(copy.source, '/:path*');
  assert.equal(copy.destination, 'https://studiodentisticofederzonigranata.it/:path*');
  assert.ok(vercel.redirects.slice(1).every((item) => !item.destination.startsWith('http')));
  const security = vercel.headers.find((item) => item.source === '/(.*)').headers.map((header) => header.key);
  assert.deepEqual(security, ['Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy']);
});

test('le fotografie pesanti sono servite in WebP', () => {
  for (const [file, needle] of [
    ['src/components/Header.astro', '/assets/menu/casi-clinici-endodonzia.webp'],
    ['src/components/ContentPage.astro', '/assets/menu/convenzioni-studio-ambulatorio.webp'],
    ['src/pages/chi-siamo.astro', '/assets/chi-siamo/hero-bambina-visita-color.webp'],
    ['src/pages/chi-siamo.astro', '/assets/chi-siamo/sede-modena-ambulatorio.webp'],
  ]) {
    assert.ok(read(file).includes(needle), needle);
    assert.ok(readFileSync(new URL(`../public${needle}`, import.meta.url)).length < 200 * 1024, `${needle} sotto 200 KB`);
  }
});

test('le guide hanno title entro 60 caratteri e description tra 80 e 160', () => {
  const guides = read('src/data/guides.js');
  const items = Array.from(guides.matchAll(/seoTitle: '([^']+)',\s*description:\s*\n?\s*'([^']+)'/g));
  assert.ok(items.length >= 18, `guide trovate: ${items.length}`);
  for (const [, title, description] of items) {
    assert.ok(title.length <= 60, `${title.length}: ${title}`);
    assert.ok(description.length >= 80 && description.length <= 160, `${description.length}: ${description}`);
  }
});

test('dati strutturati: pagina + briciole di pane, nome senza lo studio, nessun < non protetto', () => {
  const source = stripTypeScriptTypes(read('src/utils/structuredData.ts'))
    .replace(/^import .*$/m, '')
    .replace(/export (const|function|type)/g, '$1');
  const site = { source: 'https://studiodentisticofederzonigranata.it', name: 'Studio Dentistico Federzoni Granata' };
  const api = runInNewContext(`${source}; ({ buildPageStructuredData, pageNameFromTitle, serviceNode, articleNode, organizationId })`, { site, URL });
  assert.equal(api.pageNameFromTitle('Chi siamo - Studio dentistico Federzoni Granata'), 'Chi siamo');
  assert.equal(api.pageNameFromTitle('Casi clinici | Studio Dentistico Federzoni Granata'), 'Casi clinici');
  const json = api.buildPageStructuredData({
    path: '/conservativa-otturazioni/',
    title: 'Conservativa | Federzoni Granata',
    description: 'Cure <conservative>',
    schema: {
      type: 'MedicalWebPage',
      name: 'Conservativa (otturazioni)',
      crumbs: [{ name: 'Trattamenti', path: '/trattamenti/' }],
      extra: [api.serviceNode('/conservativa-otturazioni/', 'Conservativa (otturazioni)', 'Cure')],
    },
  });
  assert.ok(!json.includes('<'));
  const data = JSON.parse(json);
  const [page, breadcrumb, service] = data['@graph'];
  assert.equal(page['@type'], 'MedicalWebPage');
  assert.deepEqual(breadcrumb.itemListElement.map((item) => item.name), ['Home', 'Trattamenti', 'Conservativa (otturazioni)']);
  assert.equal(breadcrumb.itemListElement[2].item, 'https://studiodentisticofederzonigranata.it/conservativa-otturazioni/');
  assert.equal(service.provider['@id'], api.organizationId);
  assert.equal(api.organizationId, 'https://studiodentisticofederzonigranata.it/#organizzazione');
  const article = api.articleNode('/dente-anchilosato/', 'Dente anchilosato', 'Descrizione', '/assets/x.webp');
  assert.equal(article.image, 'https://studiodentisticofederzonigranata.it/assets/x.webp');
});

test('il layout genera i dati strutturati e le pagine con un grafo proprio li disattivano', () => {
  const layout = read('src/components/BaseLayout.astro');
  assert.ok(layout.includes('buildPageStructuredData') && layout.includes('<script type="application/ld+json" set:html={pageStructuredData}>'));
  assert.ok(read('src/pages/guide-e-consigli/[guide].astro').includes('schema={false}'));
  assert.ok(read('src/pages/guide-e-consigli/index.astro').includes('schema={false}'));
  assert.ok(read('src/pages/[...slug].astro').includes('const pageSchema: PageSchema | false = officePage\n  ? false'));
  for (const file of ['src/components/PeriodontalVisitLanding.astro', 'src/components/OrthodonticVisitLanding.astro', 'src/components/OrthodonticPathLanding.astro', 'src/pages/risultati-ortodonzia.astro']) {
    assert.ok(!read(file).includes('#organization\''), file);
  }
});
