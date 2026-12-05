// Pagine che mostrano il questionario «Richiedi una valutazione» (src/components/RequestQuestionnaire.astro).
export const requestPagePath = '/richiesta/';

// Copia di /richiesta/ usata solo come link «Prenotazione» delle schede Google (Google Business Profile).
// Non è collegata dal sito e non è in sitemap: chi entra da qui arriva dalla scheda Google, anche quando
// il browser non comunica la provenienza (app di Maps, pannello della ricerca).
export const businessProfileRequestPath = '/richiedi-una-visita/';

export const requestPagePaths = [requestPagePath, businessProfileRequestPath];

const withSlash = (path) => (typeof path === 'string' && path && !path.endsWith('/') ? `${path}/` : path);

export function isBusinessProfileRequestPath(path) {
  return withSlash(path) === businessProfileRequestPath;
}
