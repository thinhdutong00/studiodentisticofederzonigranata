import { site } from './site';

// Contenuti e dati delle pagine sede (/modena/ e /reggio-emilia/).
// Ogni informazione qui sotto è già pubblicata altrove nel sito: indirizzi, telefoni, orari,
// professionisti, trattamenti e recensioni. Non aggiungere dettagli non confermati dallo studio
// (parcheggi, giorni di presenza dei professionisti, prezzi).

export interface OfficeFaq {
  question: string;
  answer: string;
}

// Scheda Google della sede. Valutazione e numero di recensioni sono quelli letti sulla scheda
// nel giorno indicato in `checkedOn`: aggiornarli insieme quando si rileggono.
export interface OfficeGoogleProfile {
  name: string;
  url: string;
  latitude: number;
  longitude: number;
  rating: string;
  reviewCount: number;
  checkedOn: string;
}

// Recensioni pubblicate sulla scheda Google di quella sede, riportate senza modifiche al testo.
export interface OfficeReview {
  author: string;
  text: string;
}

export interface OfficePageConfig {
  city: string;
  path: string;
  seoTitle: string;
  seoDescription: string;
  heroKicker: string;
  heroDescription: string;
  heroImage: {
    src: string;
    srcset?: string;
    sizes?: string;
    width: number;
    height: number;
    alt: string;
    position: string;
  };
  lead: string;
  copy: string[];
  address: {
    street: string;
    postalCode: string;
    locality: string;
    region: string;
    cityLine: string;
  };
  phoneDisplay: string;
  phoneHref: string;
  phoneE164: string;
  email: string;
  // Indirizzo usato per la mappa incorporata: con il solo indirizzo Google mostra il segnaposto.
  mapQuery: string;
  otherOffice: { city: string; href: string };
  google: OfficeGoogleProfile;
  reviews: OfficeReview[];
  faqs: OfficeFaq[];
}

export const officeHours = {
  days: 'Dal lunedì al venerdì',
  time: '10:00 – 19:00',
  closed: 'Sabato e domenica chiuso',
  opens: '10:00',
  closes: '19:00',
};

const sharedFaqs = (city: string, phoneDisplay: string, phoneHref: string): OfficeFaq[] => [
  {
    question: `Quando è aperto lo studio di ${city}?`,
    answer: `Dal lunedì al venerdì, dalle 10:00 alle 19:00. Il sabato e la domenica lo studio è chiuso.`,
  },
  {
    question: 'Ho dolore o un’urgenza: cosa posso fare?',
    answer: `Negli orari di apertura chiama il <a href="${phoneHref}">${phoneDisplay}</a> oppure invia una <a href="/prenota-urgenza/">richiesta urgente</a>: la segreteria ti ricontatta per la prima disponibilità utile. Fuori dagli orari di apertura lo studio è chiuso. Nella pagina <a href="/urgenze/">urgenze</a> trovi come muoverti.`,
  },
  {
    question: 'Visitate anche i bambini?',
    answer:
      'Sì. Lo studio segue adulti e bambini: per i più piccoli ci sono la <a href="/pedodonzia-odontoiatria-infantile/">pedodonzia</a> e l’<a href="/ortodonzia-allineatori-invisibili/">ortodonzia</a>.',
  },
  {
    question: 'È la prima volta: da dove comincio?',
    answer:
      'Dalla <a href="/prima-visita/">prima visita</a>: serve a fare la diagnosi, capire le priorità e ricevere un piano con tempi e costi prima di iniziare qualsiasi cura.',
  },
];

export const officePages: Record<string, OfficePageConfig> = {
  '/modena/': {
    city: 'Modena',
    path: '/modena/',
    seoTitle: `Dentista a Modena | ${site.name}`,
    seoDescription:
      'Studio dentistico a Modena, in Via Giovanni Segantini 25, per adulti e bambini. Aperto lun–ven 10:00–19:00. Prenota una visita o chiama lo 059 345557.',
    heroKicker: 'Studio dentistico a',
    heroDescription:
      'Dentista a Modena per adulti e bambini, in Via Giovanni Segantini 25. Aperto dal lunedì al venerdì, dalle 10:00 alle 19:00.',
    heroImage: {
      src: '/assets/chi-siamo/sede-modena-ambulatorio.webp',
      srcset: '/assets/chi-siamo/sede-modena-ambulatorio-800.webp 800w, /assets/chi-siamo/sede-modena-ambulatorio.webp 1536w',
      sizes: '100vw',
      width: 1536,
      height: 1024,
      alt: 'Ambulatorio dello Studio Dentistico Federzoni Granata di Modena',
      position: '50% 50%',
    },
    lead: 'A Modena, prima di iniziare una cura ricevi una diagnosi chiara e un piano con tempi e costi.',
    copy: [
      'Lo studio segue adulti e bambini in tutte le principali aree dell’odontoiatria: dall’igiene e prevenzione all’ortodonzia, dall’implantologia alla cura delle gengive. Se non sai da dove partire, la <a href="/prima-visita/">prima visita</a> serve proprio a capire priorità e percorso.',
      'Lo studio è della Dott.ssa Chiara Federzoni e del Dott. Stefano Granata, con oltre 35 anni di esperienza. Prima di prenotare puoi conoscere <a href="/chi-siamo/">chi ti cura</a> e leggere le <a href="/recensioni/">recensioni dei pazienti</a>.',
    ],
    address: {
      street: 'Via Giovanni Segantini 25',
      postalCode: '41124',
      locality: 'Modena',
      region: 'MO',
      cityLine: '41124 Modena (MO)',
    },
    phoneDisplay: '059 345557',
    phoneHref: 'tel:+39059345557',
    phoneE164: '+39059345557',
    email: 'info.federzonigranata@gmail.com',
    mapQuery: 'Via Giovanni Segantini 25 41124 Modena',
    otherOffice: { city: 'Reggio Emilia', href: '/reggio-emilia/' },
    google: {
      name: 'Studio dentistico Federzoni-Granata Modena',
      url: 'https://www.google.com/maps?cid=9598969113766060980',
      latitude: 44.6359354,
      longitude: 10.9139333,
      rating: '5,0',
      reviewCount: 199,
      checkedOn: 'dicembre 2026',
    },
    reviews: [
      {
        author: 'Daniela Baraldi',
        text: 'Vado allo Studio dentistico Federzoni - Granata da alcuni anni, ho fatto anche percorsi impegnativi oltre che trattamenti che ognuno di noi può fare dal dentista di fiducia. Ringrazio l\'intero staff per l\' impegno, la dedizione e la capacità di spiegare nei dettagli i passaggi di ogni singolo trattamento.',
      },
      {
        author: 'Giovanni Filipponi',
        text: 'Puntuali, meticolosi, competenti sia per implantologia che per endodonzia e conservativa. Staff accogliente ed empatico. Dottori con elevata esperienza, ti mettono a tuo agio e spiegano chiaramente le attività da svolgere. Studio pulito, profumato ed accogliente.',
      },
      {
        author: 'Gabriele Minelli',
        text: 'Sorriso perfetto. Ero indeciso se fare le faccette dentali, ma posso dire che il risultato ha superato ogni mia aspettativa. Grandissima professionalità da parte del Dottore e tutto il suo staff. Siete nel posto giusto!',
      },
    ],
    faqs: sharedFaqs('Modena', '059 345557', 'tel:+39059345557'),
  },
  '/reggio-emilia/': {
    city: 'Reggio Emilia',
    path: '/reggio-emilia/',
    seoTitle: 'Dentista a Reggio Emilia | Studio Federzoni Granata',
    seoDescription:
      'Studio dentistico a Reggio Emilia, in Via Guido da Castello 8, per adulti e bambini. Aperto lun–ven 10:00–19:00. Prenota una visita o chiama lo 0522 436618.',
    heroKicker: 'Studio dentistico a',
    heroDescription:
      'Dentista a Reggio Emilia per adulti e bambini, in Via Guido da Castello 8. Aperto dal lunedì al venerdì, dalle 10:00 alle 19:00.',
    heroImage: {
      src: '/assets/sedi/professionisti-studio-federzoni-granata.webp',
      srcset: '/assets/sedi/professionisti-studio-federzoni-granata-800.webp 800w, /assets/sedi/professionisti-studio-federzoni-granata.webp 1600w',
      sizes: '100vw',
      width: 1600,
      height: 1066,
      alt: 'Due professionisti dello Studio Dentistico Federzoni Granata in ambulatorio, accanto al riunito',
      position: '62% 28%',
    },
    lead: 'A Reggio Emilia, oltre 35 anni di esperienza nella cura dei denti di adulti e bambini.',
    copy: [
      'La sede accoglie adulti e bambini per un percorso odontoiatrico completo: valutazione iniziale, igiene e prevenzione, ortodonzia, implantologia, cura delle gengive e gli altri trattamenti dello studio. Se non sai da dove partire, comincia dalla <a href="/prima-visita/">prima visita</a>.',
      'Ascolto, diagnosi e spiegazione del piano vengono prima dell’intervento: tempi e costi ti vengono presentati prima di iniziare. Lo studio è della Dott.ssa Chiara Federzoni e del Dott. Stefano Granata: puoi conoscere <a href="/chi-siamo/">chi ti cura</a> e leggere le <a href="/recensioni/">recensioni dei pazienti</a>.',
    ],
    address: {
      street: 'Via Guido da Castello 8',
      postalCode: '42121',
      locality: 'Reggio Emilia',
      region: 'RE',
      cityLine: '42121 Reggio nell’Emilia (RE)',
    },
    phoneDisplay: '0522 436618',
    phoneHref: 'tel:+390522436618',
    phoneE164: '+390522436618',
    email: 'info.federzonigranata@gmail.com',
    mapQuery: 'Via Guido da Castello 8, 42121 Reggio nell’Emilia (RE)',
    otherOffice: { city: 'Modena', href: '/modena/' },
    google: {
      name: 'Studio dentistico Federzoni-Granata Reggio Emilia',
      url: 'https://www.google.com/maps?cid=7731985142356457652',
      latitude: 44.6975445,
      longitude: 10.6290509,
      rating: '4,9',
      reviewCount: 86,
      checkedOn: 'dicembre 2026',
    },
    reviews: [
      {
        author: 'Mariachiara Merciadri',
        text: 'Sono paziente dello studio di Reggio da moltissimi anni e mi sono sempre trovata molto bene. L\'anno scorso ho intrapreso un percorso per migliorare la situazione dei miei denti con l\'ausilio degli allineatori. Lavoro impeccabile: professionalità, disponibilità, gentilezza e denti praticamente perfetti.',
      },
      {
        author: 'Emilio Spanghero',
        text: 'Professionalità e gentilezza contraddistinguono questo studio. Dopo anni senza riuscire a risolvere il mio problema, grazie a un trattamento ortodontico studiato su misura ho finalmente raggiunto il risultato desiderato. Assolutamente consigliato.',
      },
      {
        author: 'Carlotta Zani',
        text: 'Frequento lo studio da oltre 20 anni. Hanno saputo farmi superare la fobia del dentista. Sono molto attenti anche alle esigenze dei bambini, mio figlio si trova benissimo. Cordiali e professionali propongono sempre tecniche all\'avanguardia. L\'igiene di locali e attrezzature veramente impeccabile. Lo consiglio vivamente!',
      },
    ],
    faqs: sharedFaqs('Reggio Emilia', '0522 436618', 'tel:+390522436618'),
  },
};

export const getOfficePage = (path: string): OfficePageConfig | undefined => officePages[path];

// Etichette brevi per l'elenco dei trattamenti nelle pagine sede.
const treatmentLabelOverrides: Record<string, string> = {
  'Estetica diretta (faccette in composito)': 'Faccette in composito',
  'Estetica Indiretta (faccette in porcellana)': 'Faccette in ceramica',
  'Ortodonzia e Allineatori invisibili (adulti e bimbi)': 'Ortodonzia e allineatori invisibili',
  'Igiene orale e Prevenzione': 'Igiene orale e prevenzione',
  'Chirurgia Stomatologica': 'Chirurgia stomatologica',
  'Dispositivi contro il russamento e le apnee notturne': 'Russamento e apnee notturne',
};

// Stesse icone della home e di /trattamenti/ (componente TreatmentIcon).
const treatmentIconByHref: Record<string, string> = {
  '/igiene-orale-prevenzione/': 'hygiene',
  '/sbiancamento/': 'whitening',
  '/conservativa-otturazioni/': 'filling',
  '/endodonzia-devitalizzazioni/': 'endodontics',
  '/pedodonzia-odontoiatria-infantile/': 'pediatric',
  '/ortodonzia-allineatori-invisibili/': 'orthodontics',
  '/estetica-diretta-faccette-composito/': 'composite',
  '/parodontologia-cure-gengivali/': 'periodontology',
  '/protesi-fissa-mobile/': 'prosthesis',
  '/estetica-indiretta-faccette-porcellana/': 'ceramic',
  '/chirurgia-stomatologica/': 'surgery',
  '/implantologia-tradizionale-computer-guidata/': 'implantology',
  '/gnatologia-articolazione-temporo-mandibolare/': 'gnathology',
  '/dispositivi-russamento-apnee-notturne/': 'sleep',
};

export const officeTreatments = site.treatmentMenu.flatMap((category) =>
  category.items.map((item) => ({
    label: treatmentLabelOverrides[item.label] || item.label.replace(/\s*\(.*\)\s*$/, ''),
    href: item.href,
    icon: treatmentIconByHref[item.href] || 'hygiene',
  })),
);

export const officeMapEmbed = (office: OfficePageConfig) =>
  `https://www.google.com/maps?q=${encodeURIComponent(office.mapQuery)}&output=embed`;

// Link alla scheda Google della sede (non a una ricerca per indirizzo).
export const officeMapHref = (office: OfficePageConfig) => office.google.url;

// Dati strutturati della sede. Coordinate e link alla mappa vengono dalla scheda Google della sede.
// La valutazione non è marcata: Google non mostra stelle per recensioni riportate dal sito stesso.
export const officeStructuredData = (office: OfficePageConfig) => {
  const url = new URL(office.path, site.source).toString();
  const organizationId = `${site.source}/#organizzazione`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dentist',
        '@id': `${url}#studio`,
        name: `${site.name} – ${office.city}`,
        url,
        image: new URL(office.heroImage.src, site.source).toString(),
        logo: new URL(site.logo, site.source).toString(),
        telephone: office.phoneE164,
        email: office.email,
        medicalSpecialty: 'https://schema.org/Dentistry',
        address: {
          '@type': 'PostalAddress',
          streetAddress: office.address.street,
          postalCode: office.address.postalCode,
          addressLocality: office.address.locality,
          addressRegion: office.address.region,
          addressCountry: 'IT',
        },
        areaServed: office.city,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: office.google.latitude,
          longitude: office.google.longitude,
        },
        hasMap: office.google.url,
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: officeHours.opens,
            closes: officeHours.closes,
          },
        ],
        parentOrganization: {
          '@type': 'Organization',
          '@id': organizationId,
          name: site.name,
          url: site.source,
        },
        sameAs: site.social.map((item) => item.url),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.source },
          { '@type': 'ListItem', position: 2, name: `Studio dentistico a ${office.city}`, item: url },
        ],
      },
    ],
  };
};
