// Icone a linea dell'elenco nell'apertura delle pagine trattamento (griglia 24×24, tratto 1,5).
// Ogni voce è il contenuto di un <svg viewBox="0 0 24 24"> disegnato con stroke="currentColor".
const TOOTH =
  'M8.2 3.5c-2.7 0-4.4 2.2-4.1 5 .2 2 1.2 3.2 1.8 4.8.7 1.8.6 5.2 2.3 6.6 1 .8 1.7-2.2 3.8-2.2s2.8 3 3.8 2.2c1.7-1.4 1.6-4.8 2.3-6.6.6-1.6 1.6-2.8 1.8-4.8.3-2.8-1.4-5-4.1-5-1.6 0-2.4.8-3.8.8s-2.2-.8-3.8-.8Z';

export const trustIcons = {
  // Valutazione, studio del caso
  diagnosis: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.3 15.3 5.2 5.2M10.5 7.8v5.4M7.8 10.5h5.4"/>',
  // Radiografia
  xray: `<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="${TOOTH}" transform="translate(6 6.1) scale(.5)" vector-effect="non-scaling-stroke"/><path d="M6.5 6.5h1.5M16 17.5h1.5"/>`,
  // Approccio conservativo, prevenzione
  shield: '<path d="M12 3.2 19 6v5.2c0 4.3-2.8 7.7-7 9.6-4.2-1.9-7-5.3-7-9.6V6l7-2.8Z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.6"/>',
  // Restauro modellato sul dente
  tooth: `<path d="${TOOTH}"/>`,
  // Canali radicolari
  canal: `<path d="${TOOTH}"/><path d="M9.8 8.6h4.4M9.8 8.6c-.1 3.4 0 6.6-.9 9.6M14.2 8.6c.1 3.4 0 6.6.9 9.6"/>`,
  // Controlli e richiami programmati
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8.7 15l2.2 2.1 4.4-4.5"/>',
  // Bambini
  child: '<circle cx="12" cy="12.5" r="8"/><path d="M9.2 11.5h.01M14.8 11.5h.01M9.3 15c1.6 1.5 3.8 1.5 5.4 0M11.2 4.6c-.2 1.2.4 2 1.6 2.1"/>',
  // Famiglia
  family: '<circle cx="9" cy="7" r="3"/><path d="M3.5 20v-1.2c0-3.1 2.5-5.6 5.5-5.6s5.5 2.5 5.5 5.6V20"/><circle cx="17.6" cy="11" r="2.2"/><path d="M15.4 20v-.9c0-1.8 1-3.2 2.2-3.2s2.4 1.4 2.4 3.2v.9"/>',
  // Collaborazione tra specialisti
  team: '<circle cx="12" cy="7.5" r="2.8"/><path d="M7 20v-1.2c0-2.8 2.2-5 5-5s5 2.2 5 5V20"/><circle cx="5.5" cy="10" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M2.5 19v-.6c0-1.9 1.3-3.4 3-3.4M21.5 19v-.6c0-1.9-1.3-3.4-3-3.4"/>',
  // Scelte condivise con il paziente
  dialogue: '<path d="M4 4.5h10.5A1.5 1.5 0 0 1 16 6v6a1.5 1.5 0 0 1-1.5 1.5H8.5l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5Z"/><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5H19v2.5L15.8 18h-5.3A1.5 1.5 0 0 1 9 16.5v-1M5.8 8h7M5.8 10.6h4.5"/>',
  // Progetto, pianificazione
  blueprint: '<path d="M4 20V5l15 15H4Z"/><path d="M8 16v-4.3l4.3 4.3H8ZM4 9h2.2M4 12.3h1.4"/>',
  // Funzione ed estetica in equilibrio
  balance: '<path d="M12 3.5v17M8.5 20.5h7M5 7h14M2.5 13a2.5 2.5 0 0 0 5 0L5 7l-2.5 6ZM16.5 13a2.5 2.5 0 0 0 5 0L19 7l-2.5 6Z"/>',
  // Forma e colore (scala colori dentale)
  palette: '<path d="M4 4h16M5 4h3.5v11a1.75 1.75 0 0 1-3.5 0V4ZM10.25 4h3.5v14a1.75 1.75 0 0 1-3.5 0V4ZM15.5 4H19v9a1.75 1.75 0 0 1-3.5 0V4Z"/>',
  // Materiale a strati, riparabile
  layers: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8 12 3.5Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  // Seduta e dispositivo calibrati
  sliders: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  // Soluzione scelta sul singolo caso
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  // Quadro clinico, valutazione funzionale
  pulse: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M6.5 13h2.3l1.5-3.6 2.6 6.2 2-4.6 1 2h1.6"/>',
  // Sonno
  moon: '<path d="M18.5 15.5A8 8 0 0 1 8.5 5.2a8 8 0 1 0 10 10.3Z"/><path d="M16.5 4v3M15 5.5h3"/>',
  // Indicazioni scritte e controllo
  clipboard: '<path d="M8.5 4.5h-2A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5h-2"/><rect x="8.5" y="3" width="7" height="3" rx="1"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
  // Sedi
  pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  // Impianto
  implant: '<path d="M8 4.2h8l1.2 3.4c.5 1.5-.6 3-2.2 3H9c-1.6 0-2.7-1.5-2.2-3L8 4.2Z"/><path d="M10 10.6v8.2M14 10.6v8.2M9 13h6M9 16h6M10.5 20.5h3"/>',
  // Sonda parodontale graduata
  probe: '<path d="M3.5 19.2 9.8 12.9l1.3 1.3-6.3 6.3Z"/><path d="M10.5 13.5 17 7l1.4-1.4c.7-.7.7-1.8 0-2.4M11.6 11.1l1.4 1.4M13.6 9.1l1.4 1.4"/>',
  // Approccio reversibile
  reversible: '<path d="M19.5 9A8 8 0 0 0 5.3 7.2M4.5 15a8 8 0 0 0 14.2 1.8"/><path d="M5 3.5v4h4M19 20.5v-4h-4"/>',
} as const;

export type TrustIconName = keyof typeof trustIcons;
