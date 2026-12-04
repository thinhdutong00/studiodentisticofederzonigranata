import { site } from './site';

export const publishedPages = [...site.pages, ...site.navigationPages, ...site.treatmentPages]
  // /new-page/ era un residuo del vecchio sito: ora reindirizza all'implantologia (vercel.json).
  .filter((page) => page.path !== '/landing-ortodonzia/' && page.path !== '/new-page/');
