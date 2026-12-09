// Icone dell'elenco nell'apertura delle pagine trattamento.
// Stesso disegno delle icone del menu (src/components/TreatmentIcon.astro): griglia 48×48,
// tratto 1,8, stroke="currentColor". Ogni voce è il contenuto di un <svg viewBox="0 0 48 48">.

// Dente (molare) delle icone del menu: occupa x 8,8–39,2 e y 10,8–34, centro (24; 22,4).
const TOOTH =
  'M15.8 10.8c2.8 0 5.1 1.9 8.2 1.9s5.4-1.9 8.2-1.9c4.7 0 7.7 4.1 6.9 9.2-.9 5.9-3.2 14-6.9 14-3 0-3.5-6.3-8.2-6.3S18.8 34 15.8 34c-3.7 0-6-8.1-6.9-14-.8-5.1 2.2-9.2 6.9-9.2Z';
// Dente con radici (endodonzia nel menu): centro (24; 24,2).
const ROOT_TOOTH =
  'M15.8 9.8c2.8 0 5.1 1.8 8.2 1.8s5.4-1.8 8.2-1.8c4.6 0 7.5 3.9 6.7 8.9-.8 5.1-2.6 9.9-5.4 12.8-2.2 2.3-2.3 7.1-5 7.1-2.3 0-1.5-10.2-4.5-10.2s-2.2 10.2-4.5 10.2c-2.7 0-2.8-4.8-5-7.1-2.8-2.9-4.6-7.7-5.4-12.8-.8-5 2.1-8.9 6.7-8.9Z';

// Dente rimpicciolito con centro in (cx; cy): il tratto viene compensato per restare 1,8.
const tooth = (cx: number, cy: number, scale: number, path = TOOTH, pathCenterY = 22.4, flip = false) => {
  const tx = +(cx - scale * 24).toFixed(2);
  const ty = +(flip ? cy + scale * pathCenterY : cy - scale * pathCenterY).toFixed(2);
  const sy = flip ? -scale : scale;
  return `<path d="${path}" transform="translate(${tx} ${ty}) scale(${scale} ${sy})" stroke-width="${+(1.8 / scale).toFixed(2)}"/>`;
};

export const trustIcons = {
  // Valutazione e visita: specchietto odontoiatrico
  evaluation:
    '<circle cx="30" cy="17" r="9"/><path d="M25.6 13.6a5.8 5.8 0 0 1 4.6-2.7M23.6 23.4l-5.2 5.2M19.9 30.1 11 39a2.12 2.12 0 0 1-3-3l8.9-8.9Z"/>',
  // Radiografia del dente
  xray: `<rect x="7" y="8" width="34" height="32" rx="5"/>${tooth(24, 24, 0.62, ROOT_TOOTH, 24.2)}<path d="M11.5 12.5h4"/>`,
  // Approccio conservativo, prevenzione, tessuti preservati: dente protetto
  protect: `<path d="M24 6.5 38 12v9.5c0 8.6-5.6 15.4-14 19.2-8.4-3.8-14-10.6-14-19.2V12l14-5.5Z"/>${tooth(24, 23, 0.5)}`,
  // Restauro (intarsio) sul singolo dente
  restoration: `<path d="${TOOTH}"/><path d="M18.5 16.4c3.7 1.6 7.3 1.6 11 0l-1.3 5.6h-8.4l-1.3-5.6Z"/>`,
  // Canali radicolari
  canals: `<path d="${ROOT_TOOTH}"/><path d="M19 18.5c3.5 2.3 2.6 6.7.7 10.6M29 18.5c-3.5 2.3-2.6 6.7-.7 10.6"/>`,
  // Controlli e richiami: calendario con dente
  recall: `<rect x="7" y="10" width="34" height="30" rx="5"/><path d="M15.5 6.5v7M32.5 6.5v7M7 18h34"/>${tooth(24, 29, 0.42)}`,
  // Bambini: dente che sorride
  child: `<path d="${TOOTH}"/><path d="M18.5 20h.1M29.4 20h.1M18.5 24.5c1.6 2.2 3.4 3.2 5.5 3.2s3.9-1 5.5-3.2"/>`,
  // Famiglia: dente grande e dente piccolo
  family: `${tooth(18.5, 20.5, 0.72)}${tooth(35, 32.5, 0.45)}`,
  // Collaborazione tra specialisti
  team:
    '<circle cx="17" cy="16" r="5"/><path d="M7.5 39v-3c0-5.8 4.3-10 9.5-10s9.5 4.2 9.5 10v3"/><circle cx="31.5" cy="19" r="4.2"/><path d="M29.4 28.3c.7-.2 1.4-.3 2.1-.3 4.6 0 8.5 3.8 8.5 8.7V39M37 5.5v8M33 9.5h8"/>',
  // Scelte condivise: dialogo sul dente
  consult: `<path d="M10 8.5h28a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H22l-8 7v-7h-4a4 4 0 0 1-4-4v-15a4 4 0 0 1 4-4Z"/>${tooth(24, 20, 0.5)}`,
  // Progetto e piano: dente con quote di misura
  plan: `${tooth(26, 26, 0.72)}<path d="M15 11h22M15 9v4M37 9v4M8.5 17.6v16.7M6.5 17.6h4M6.5 34.3h4"/>`,
  // Indicazioni dopo l'intervento: cartella clinica
  instructions:
    '<path d="M17 9h-4a3 3 0 0 0-3 3v26a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3V12a3 3 0 0 0-3-3h-4"/><rect x="17" y="6" width="14" height="6" rx="2"/><path d="M24 17.5v8M20 21.5h8M17 31h14M17 36h9"/>',
  // Funzione ed estetica: denti che chiudono e luce del sorriso
  occlusion: `${tooth(22, 15, 0.55, TOOTH, 22.4, true)}${tooth(22, 33, 0.55)}<path d="M40 20.5v6M37 23.5h6"/>`,
  // Forma e colore: dente e campioni di colore
  shade: `${tooth(24, 17, 0.62)}<circle cx="14.5" cy="35" r="3.5"/><circle cx="24" cy="35" r="3.5"/><circle cx="33.5" cy="35" r="3.5"/>`,
  // Materiale stratificato e riparabile
  layers: `<path d="${TOOTH}"/><path d="M14 17.5c6.5 2.5 13.5 2.5 20 0M15.3 23c5.8 2.2 11.6 2.2 17.4 0"/>`,
  // Seduta calibrata: dente e regolazione
  calibrate: `${tooth(24, 18, 0.62)}<path d="M8 35h17M33 35h7"/><circle cx="29" cy="35" r="4"/>`,
  // Dispositivo orale (arcata) su misura e regolabile
  device:
    '<path d="M9 35c0-9 1.5-15.5 4.5-20C16.4 10.5 19.8 8 24 8s7.6 2.5 10.5 7c3 4.5 4.5 11 4.5 20M16 35c0-7 .9-12 2.8-15.2C20.2 17.4 22 16 24 16s3.8 1.4 5.2 3.8C31.1 23 32 28 32 35M9 35h7M32 35h7M24 8v8M17.4 11.2l2.9 6.1M30.6 11.2l-2.9 6.1M11.6 21.6l5.9 2M36.4 21.6l-5.9 2M17 41.5h14M19.5 39 17 41.5l2.5 2.5M28.5 39l2.5 2.5-2.5 2.5"/>',
  // Soluzione scelta sul singolo caso: dente al centro del mirino
  target: `<circle cx="24" cy="24" r="16"/>${tooth(24, 24, 0.55)}<path d="M24 4v6M24 38v6M4 24h6M38 24h6"/>`,
  // Sondaggio parodontale: sonda graduata tra dente e gengiva
  probe: `${tooth(19.5, 18.5, 0.62)}<path d="M6 29c3.5-2.2 7-2.2 10.5 0s7 2.2 10.5 0M9 34.5c3-1.8 6-1.8 9 0s6 1.8 9 0M42.5 6.5l-6.7 10-4.3 10.5M33 19l3 1.2M31.9 21.7l3 1.2"/>`,
  // Terapia guidata dal rischio: indicatore clinico
  risk:
    '<path d="M8.5 33a15.5 15.5 0 0 1 31 0M24 14.5v3.5M13 19l2.4 2.4M35 19l-2.4 2.4M24 33l6.5-8.5M8.5 38.5h31"/><circle cx="24" cy="33" r="2.3"/>',
  // Valutazione funzionale: mandibola e articolazione (gnatologia nel menu)
  jaw: '<path d="M13 10.5c0 8.5 2.3 14.2 6.8 17.2 2.8 1.8 6.1 1.8 8.9.3 3.9-2.1 6.3-6.2 6.3-11.5"/><path d="M16.5 17.5c4.8 1.7 9.8 1.7 15 0M18.5 22c3.7 1.3 7.3 1.3 11 0M28.7 28c1.8 2.3 2.3 5.3 1.3 9M19.8 27.7c-1.4 2.5-1.6 5.5-.3 9.1"/><circle cx="36.5" cy="11.5" r="3.5"/>',
  // Approccio reversibile
  reversible: `${tooth(24, 24, 0.55)}<path d="M38.5 16.5A16 16 0 0 0 10.4 14M10 6.5V14h7.5M9.5 31.5A16 16 0 0 0 37.6 34M38 41.5V34h-7.5"/>`,
  // Sonno (russamento e apnee nel menu)
  sleep: '<path d="M28.5 8.5A13.2 13.2 0 1 0 39 28.8 15.5 15.5 0 0 1 28.5 8.5Z"/><path d="M8 13h8l-8 7h8M18 8h6l-6 5h6"/>',
  // Impianto (implantologia nel menu)
  implant:
    '<path d="M17 9h14l-2 6H19l-2-6ZM19 15h10M18 20h12M19.5 25h9M21 30h6M22.5 35h3"/><path d="M20 15v3M28 15v3M21.5 30 24 39l2.5-9"/>',
  // Sedi: segnaposto con dente
  pin: `<path d="M24 42s13-11.2 13-22a13 13 0 0 0-26 0c0 10.8 13 22 13 22Z"/>${tooth(24, 20, 0.42)}`,
} as const;

export type TrustIconName = keyof typeof trustIcons;
