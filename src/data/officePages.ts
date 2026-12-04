import { site } from './site';

// Contenuti e dati delle pagine sede (/modena/ e /reggio-emilia/).
// Ogni informazione qui sotto è già pubblicata altrove nel sito: indirizzi, telefoni, orari,
// professionisti, trattamenti e recensioni. Non aggiungere dettagli non confermati dallo studio
// (parcheggi, giorni di presenza dei professionisti, prezzi).

export interface OfficeFaq {
  question: string;
  answer: string;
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
  mapQuery: string;
  otherOffice: { city: string; href: string };
  reviewAuthors: string[];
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
    reviewAuthors: ['romolo ferorelli', 'Francesca Tassinari', 'ALESSANDRA GREGGIO'],
    faqs: sharedFaqs('Modena', '059 345557', 'tel:+39059345557'),
  },
  '/reggio-emilia/': {
    city: 'Reggio Emilia',
    path: '/reggio-emilia/',
    seoTitle: `Dentista a Reggio Emilia | ${site.name}`,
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
    reviewAuthors: ['Claudio Predieri', 'Francesca Tassinari', 'ALESSANDRA GREGGIO'],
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

export const officeMapHref = (office: OfficePageConfig) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.mapQuery)}`;

// Dati strutturati della sede: solo informazioni già presenti nel sito.
// Le coordinate non sono incluse finché lo studio non le conferma dalla scheda Google.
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
        hasMap: officeMapHref(office),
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
