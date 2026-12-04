import { site } from '../data/site';

// Identificativi condivisi: la home descrive lo studio con questi @id, le altre pagine li richiamano.
export const organizationId = `${site.source}/#organizzazione`;
export const websiteId = `${site.source}/#sito`;

export type Crumb = { name: string; path: string };

export type PageSchema = {
  /** Tipo schema.org della pagina: WebPage, MedicalWebPage, CollectionPage, AboutPage, ContactPage… */
  type?: string;
  /** Nome della pagina nelle briciole di pane; di default il title senza il nome dello studio. */
  name?: string;
  /** Livelli intermedi tra Home e la pagina (la pagina stessa è aggiunta in fondo). */
  crumbs?: Crumb[];
  /** Nodi aggiuntivi (Service, Article, Dentist…) da mettere nello stesso grafo. */
  extra?: Record<string, unknown>[];
  /** Collega la pagina allo studio (pagine su chi siamo, contatti e sedi). */
  aboutOrganization?: boolean;
};

export const absoluteUrl = (path: string) => new URL(path, site.source).toString();

/** Toglie dal title il nome dello studio aggiunto in coda ("Chi siamo - Studio…", "Casi clinici | Studio…"). */
export function pageNameFromTitle(title: string): string {
  return title.split(/\s[|–-]\s/)[0].trim();
}

export function buildPageStructuredData({
  path,
  title,
  description,
  schema = {},
}: {
  path: string;
  title: string;
  description: string;
  schema?: PageSchema;
}): string {
  const url = absoluteUrl(path);
  const name = schema.name || pageNameFromTitle(title);
  const crumbs: Crumb[] = [{ name: 'Home', path: '/' }, ...(schema.crumbs || []), { name, path }];
  const webPage: Record<string, unknown> = {
    '@type': schema.type || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'it-IT',
    isPartOf: { '@id': websiteId },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
  if (schema.aboutOrganization) webPage.about = { '@id': organizationId };

  const graph = [
    webPage,
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    },
    ...(schema.extra || []),
  ];

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

/** Servizio offerto dallo studio nelle due sedi (pagine trattamento). */
export function serviceNode(path: string, name: string, description: string): Record<string, unknown> {
  const url = absoluteUrl(path);
  return {
    '@type': 'Service',
    '@id': `${url}#servizio`,
    name,
    description,
    url,
    serviceType: name,
    areaServed: ['Modena', 'Reggio Emilia'],
    provider: { '@type': 'Organization', '@id': organizationId, name: site.name, url: `${site.source}/` },
    mainEntityOfPage: { '@id': `${url}#webpage` },
  };
}

/** Articolo informativo dello studio. */
export function articleNode(path: string, headline: string, description: string, image?: string): Record<string, unknown> {
  const url = absoluteUrl(path);
  const studio = { '@type': 'Organization', '@id': organizationId, name: site.name, url: `${site.source}/` };
  return {
    '@type': 'Article',
    '@id': `${url}#articolo`,
    headline: headline.length > 110 ? `${headline.slice(0, 107)}…` : headline,
    description,
    inLanguage: 'it-IT',
    mainEntityOfPage: { '@id': `${url}#webpage` },
    ...(image ? { image: absoluteUrl(image) } : {}),
    author: studio,
    publisher: studio,
  };
}
