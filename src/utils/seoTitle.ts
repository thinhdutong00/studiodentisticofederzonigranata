// Title delle pagine: il nome completo dello studio dopo il tema della pagina solo se il totale resta
// entro la lunghezza che Google mostra per intero; altrimenti la forma breve, altrimenti il solo tema.
const SHORT_BRAND = 'Federzoni Granata';

export function seoTitle(base: string, brand: string, max = 60): string {
  const full = `${base} | ${brand}`;
  if (full.length <= max) return full;
  const short = `${base} | ${SHORT_BRAND}`;
  return short.length <= max ? short : base;
}
