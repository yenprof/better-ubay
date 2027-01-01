import type { Messages } from './en';

export type CopyReviewStatus = 'unreviewed' | 'reviewed';

export interface CopyReview {
  status: CopyReviewStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

/** Human review metadata controls the draft label shown by the production language switcher. */
export const cebCopyReview: CopyReview = {
  status: 'reviewed',
  reviewedBy: '@yenprof',
  reviewedAt: '2027-01-02',
};

export const cebMessages: Messages = {
  common: {
    brandName: 'Better Ubay',
    brandTagline: 'Portal sa impormasyon sa komunidad',
    ubay: 'Ubay',
    ubayBohol: 'Ubay, Bohol',
    ubayLocation: 'Ubay · Bohol · Pilipinas',
    boholPhilippines: 'Bohol, Pilipinas',
    notYetVerified: 'Wala pa mapamatud-i',
    officialWebsite: 'Opisyal nga website',
    sources: 'Mga tinubdan',
    review: 'Pagsusi',
    lastReviewed: 'Kataposang gisusi',
    reviewedBy: 'Gisusi ni',
    reviewCycle: 'Siklo sa pagsusi',
    days: '{count} ka adlaw',
    suggestCorrection: 'Magsugyot og koreksyon',
    reportMissing: 'Ireport ang nawala o lipas na nga impormasyon',
    returnHomepage: 'Balik sa pangunang panid',
    viewInformation: 'Tan-awa ang impormasyon',
    explore: 'Susiha',
    confirmationStatusLabels: {
      needs_office_confirmation: 'Kinahanglan kumpirmahon sa opisina',
      office_confirmed: 'Nakumpirma sa opisina',
      outdated: 'Lipas na',
      archived: 'Gi-archive',
    },
    serviceCountSingular: '{count} ka giya sa serbisyo',
    serviceCountPlural: '{count} ka giya sa serbisyo',
    serviceAudienceLabels: {
      public: 'Publiko',
      staff: 'LGU staff',
      barangay: 'Barangay',
    },
  },
  layout: {
    skipToMain: 'Laktaw ngadto sa pangunang sulod',
  },
  languageSwitcher: {
    ariaLabel: 'Pinulongan',
    english: 'English',
    cebuano: 'Cebuano',
  },
  header: {
    navAriaLabel: 'Pangunang nabigasyon',
    menuOpen: 'Ablihi ang menu',
    menuClose: 'Isira ang menu',
    findHelp: 'Pangita og tabang',
    findHelpAriaLabel: 'Pangita og tabang: pagpangita sa Better Ubay',
    services: 'Mga serbisyo',
    government: 'Gobyerno',
    barangays: 'Mga barangay',
    news: 'Mga balita',
    transparency: 'Katin-aw',
    about: 'Mahitungod',
  },
  footer: {
    navigationLabel: 'Mga link sa footer',
    tagline: 'Portal sa impormasyon sa komunidad · Ubay, Bohol',
    municipalAddressLabel: 'Adres sa munisipyo',
    municipalEmailLabel: 'Email sa munisipyo',
    explore: 'Susiha',
    accountability: 'Pagkamay-kaakohan',
    services: 'Mga serbisyo',
    government: 'Gobyerno',
    barangays: 'Mga barangay',
    news: 'Mga balita',
    emergencyContacts: 'Mga numero sa emerhensya',
    publicRecords: 'Mga publikong rekord',
    officials: 'Mga opisyal',
    aboutPortal: 'Mahitungod niining portal',
    sources: 'Mga tinubdan',
    corrections: 'Mga koreksyon',
    correctionsEmail: 'Email para sa mga koreksyon o kabalaka',
    feedbackAndComplaints: 'Feedback ug mga reklamo',
    privacy: 'Pribasiya',
    accessibility: 'Aksesibilidad',
    disclaimer:
      'Portal nga gipadagan sa komunidad ug dili opisyal; dili kini website sa gobyerno. Ang mga rekord adunay link sa tinubdan kung anaa. Kumpirmaha ang kasamtangang detalye sa opisina nga may katungdanan.',
    costLabel: 'Gasto sa katawhan sa Ubay:',
    costAmount: '₱0',
    copyright: '© 2027 Better Ubay contributors',
    licenseNote:
      'Ang code sa website adunay lisensya nga MIT; mahimong lahi ang mga termino sa materyal sa ikatulong partido.',
    repoLink: 'Motampo sa code sa Better Ubay sa GitHub',
  },
  notice: {
    ariaLabel: 'Estado sa portal',
    lead: 'Gipadagan sa komunidad, dili opisyal nga portal.',
    body: 'Ang Better Ubay dili usa ka website sa gobyerno. Palihog kumpirmaha ang mga transaksyon, kinahanglanon, ug impormasyon sa emerhensya sa opisina nga may katungdanan.',
    officialFacebookLead: 'Para sa opisyal nga mga pahibalo sa munisipyo, adto sa:',
    officialFacebookPage: 'Opisyal nga panid sa Facebook',
  },
  emergencyStrip: {
    ariaLabel: 'Impormasyon sa emerhensya',
  },
  map: {
    loading: 'Nagkarga sa impormasyon mahitungod sa Ubay…',
    ariaLabel: 'Mapa sa Ubay, Bohol',
    popupPlace: 'Bohol, Pilipinas',
    boundaryUnavailable:
      'Wala makarga ang interaktibo nga mapa sa utlanan sa barangay. Temporaryong wala magamit ang datos sa utlanan o mga resource sa mapa.',
    weatherKicker: 'Ubay karon',
    unavailable:
      'Temporaryo nga wala magamit ang impormasyon sa panahon.',
    loadingWeather: 'Nagkarga sa kasamtangang kahimtang sa panahon…',
    feelsLike: 'Mura og',
    wind: 'Hangin',
    source: 'Mapa: OpenStreetMap · Panahon: Open-Meteo',
    updatedAt: 'Na-update {time}',
    refreshHint: 'I-refresh para sa pinakabag-ong update.',
    weatherClear: 'Klaro',
    weatherPartlyCloudy: 'Medyo panganod',
    weatherFog: 'Gabon',
    weatherRain: 'Ulan',
    weatherRainShowers: 'Pag-ulan',
    weatherThunderstorms: 'Unos nga dunay kilat ug dalugdog',
    weatherCurrent: 'Kasamtangang kahimtang sa panahon',
  },
  pages: {
    home: {
      meta: {
        title: 'Better Ubay - Portal sa Impormasyon sa Komunidad',
        description:
          'Pangitaa ang mga lokal nga serbisyo, impormasyon sa gobyerno, pampublikong pahibalo, ug mga rekord sa pagkamay-kaakohan sa Ubay, Bohol.',
      },
    },
    services: {
      meta: {
        title: 'Mga Serbisyo | Better Ubay',
        description:
          'Susiha ang mga kategorya sa serbisyo sa lungsoranon ug impormasyon sa publikong transaksyon sa Ubay, Bohol.',
      },
    },
    serviceDetail: {
      meta: {
        title: 'Giya sa Serbisyo | Better Ubay',
        description:
          'Susiha ang mga kinahanglanon, gasto, lakang, kontak sa opisina, ug mga tinubdan para sa usa ka napamatud-ang giya sa serbisyo.',
      },
    },
    government: {
      meta: {
        title: 'Gobyerno | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang rekord sa opisina sa munisipyo, mga pampublikong opisyal, termino, ug impormasyon nga dunay tinubdan para sa Ubay, Bohol.',
      },
    },
    officeDetail: {
      meta: {
        title: 'Detalye sa Opisina | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang detalye sa kontak sa pampublikong opisina, petsa sa pagsusi, ug mga tinubdan para sa Ubay, Bohol.',
      },
    },
    feedback: {
      meta: {
        title: 'Feedback ug mga Reklamo | Better Ubay',
        description:
          "Opisyal nga giya sa Citizen's Charter para sa feedback ug mga reklamo sa lungsoranon sa Ubay, Bohol.",
      },
    },
    barangays: {
      meta: {
        title: 'Mga Barangay | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang ngalan sa barangay, kapitan sa Punong Barangay, kodigo sa PSGC, ug mga tinubdan para sa Ubay, Bohol.',
      },
    },
    barangayDetail: {
      meta: {
        title: 'Detalye sa Barangay | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang detalye sa barangay, kapitan sa Punong Barangay, kodigo sa PSGC, ug mga tinubdan para sa Ubay, Bohol.',
      },
    },
    news: {
      meta: {
        title: 'Mga Balita ug Pahibalo | Better Ubay',
        description:
          'Dili pa andam ang panid sa mga balita ug pahibalo sa Better Ubay para sa mga balita o pinakabag-ong update gikan sa Ubay, Bohol.',
      },
    },
    transparency: {
      meta: {
        title: 'Katin-aw | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang publikong dokumento, badyet, pahibalo sa pagpamalit, report, ug mga rekord sa pagkamay-kaakohan para sa Ubay, Bohol.',
      },
    },
    documentDetail: {
      meta: {
        title: 'Detalye sa Dokumento | Better Ubay',
        description:
          'Susiha ang mga napamatud-ang detalye sa publikong dokumento, pag-access sa file, mga tinubdan, ug petsa sa pagsusi para sa Ubay, Bohol.',
      },
    },
    about: {
      meta: {
        title: 'Mahitungod | Better Ubay',
        description:
          'Pagkat-on mahitungod sa Better Ubay, ang dili opisyal nga portal sa impormasyon nga gipadagan sa komunidad.',
      },
    },
    sources: {
      meta: {
        title: 'Mga Tinubdan | Better Ubay',
        description:
          'Basaha kung giunsa sa Better Ubay pag-ila ug pagpakita sa mga tinubdan sa pampublikong impormasyon.',
      },
    },
    corrections: {
      meta: {
        title: 'Mga Koreksyon | Better Ubay',
        description:
          'Pagkat-on kung unsaon pagreport og sayop nga publikong rekord sa Better Ubay.',
      },
    },
    privacy: {
      meta: {
        title: 'Pribasiya | Better Ubay',
        description:
          'Susiha ang pribasiya ug panggawi sa mga gawas nga serbisyo sa Better Ubay.',
      },
    },
    accessibility: {
      meta: {
        title: 'Aksesibilidad | Better Ubay',
        description:
          'Basaha ang mga saad sa aksesibilidad sa Better Ubay ug mga detalye sa suporta.',
      },
    },
    emergency: {
      meta: {
        title: 'Mga Kontak sa Emerhensya | Better Ubay',
        description:
          'Impormasyon sa nasyonal nga hotline sa emerhensya ug kahimtang sa napamatud-ang lokal nga kontak sa emerhensya para sa Ubay, Bohol.',
      },
    },
    search: {
      meta: {
        title: 'Pagpangita | Better Ubay',
        description:
          'Pangitaa ang napamatud-ang mga panid sa Better Ubay ug mga napatik nga giya sa serbisyo sa lungsoranon.',
      },
    },
    notFound: {
      meta: {
        title: 'Wala Makita ang Panid | Better Ubay',
        description: 'Wala makita ang gipangayo nga panid sa Better Ubay.',
      },
    },
  },
  home: {
    hero: {
      title: 'Lokal nga impormasyon para sa matag adlaw sa Ubay.',
      description:
        'Pangitaa ang mga serbisyo sa munisipyo, impormasyon sa gobyerno, pampublikong pahibalo, ug mga rekord nga may pagkamay-kaakohan sa usa ka portal nga gitukod sa komunidad.',
      primaryAction: 'Pangita og serbisyo',
      secondaryAction: 'Susiha ang gobyerno',
      markAriaLabel: 'Emblema sibiko sa Better Ubay',
    },
    mapLoading: 'Nagkarga sa impormasyon mahitungod sa Ubay…',
    services: {
      kicker: 'Mga serbisyo sa lungsoranon',
      title: 'Unsa ang imong kinahanglan buhaton?',
      viewAll: 'Tan-awa ang tanang serbisyo',
      health: 'Mga serbisyo sa kahimsog',
      permits: 'Mga permiso sa negosyo',
      assistance: 'Tabang sosyal',
      sanitation: 'Basura ug sanitasyon',
    },
    beforeTransaction: {
      kicker: 'Sa wala pa ang transaksyon',
      title: 'Kumpirmaha ang mga kinahanglanon ug kontak sa opisina',
      description:
        'Mahimong mausab ang mga kinahanglanon. Kumpirmaha ang mga bayranan, iskedyul, ug opisyal nga instruksyon sa opisina sa munisipyo nga may katungdanan.',
      action: 'Pangita og opisina',
    },
    publicInformation: {
      kicker: 'Impormasyon sa publiko',
      title: 'Mahibalo kung giunsa pagdumala ang Ubay',
      explore: 'Susiha',
      governmentTitle: 'Gobyerno',
      governmentText:
        'Mga opisyal, opisina, katungdanan, ug impormasyon sa pampublikong kontak.',
      transparencyTitle: 'Katin-aw',
      transparencyText:
        'Mga badyet, pagpamalit, report sa pinansya, ug mga publikong rekord.',
      noticesTitle: 'Lokal nga pahibalo',
      noticesText:
        'Napamatud-ang anunsyo ug update sa munisipyo gikan sa pampublikong tinubdan.',
    },
    municipality: {
      kicker: 'Estadistika sa tibuok munisipyo',
      title: 'Ang Ubay sa Usa ka Sulyap',
      description:
        'Populasyon, gidaghanon sa barangay, klase sa kita, ug gilapdon sa yuta sa Ubay, Bohol.',
      populationLabel: 'Populasyon',
      populationReference: 'PSA PSGC · 2024 POPCEN · 1 Hulyo 2024',
      barangaysLabel: 'Mga barangay',
      barangaysReference: 'PSA PSGC · hangtod 31 Hulyo 2025',
      landAreaLabel: 'Gilapdon sa yuta',
      landAreaReference: 'LMB land-area masterlist · 2013',
      incomeLabel: 'Klase sa kita sa munisipyo',
      incomeReference: 'PSA PSGC · gi-update 31 Hulyo 2025',
      viewBarangays: 'Tan-awa ang tanang 44 ka barangay',
    },
  },
  servicesPage: {
    kicker: 'Mga serbisyo sa lungsoranon',
    title: 'Mga lokal nga serbisyo ug adlaw-adlaw nga transaksyon',
    description:
      'Pangitaa ang mga kinahanglanon, lakang, bayronon, ug kontak sa opisina para sa mga serbisyo sa munisipyo.',
    emptyTitle: 'Wala pa napamatud-ang giya sa serbisyo',
    emptyDescription:
      'Wala pa magpatik ang Better Ubay og napamatud-ang rekord sa serbisyo. Susiha ang opisyal nga mga channel sa munisipyo o magdugang og rekord nga dunay tinubdan.',
    action: 'Ireport ang nawala o lipas na nga impormasyon',
    searchLabel: 'Pangitaa ang mga serbisyo',
    searchPlaceholder: 'Pangitaa pinaagi sa serbisyo o opisina',
    clearFilters: 'Limpyohi ang mga filter',
    resultSingular: '{count} serbisyo ang gipakita',
    resultPlural: '{count} mga serbisyo ang gipakita',
    filtersAriaLabel: 'Mga kategorya sa serbisyo',
    allServices: 'Tanang serbisyo',
    categoryLabels: {
      agriculture: 'Agrikultura',
      'budget-and-accounting': 'Badyet ug pag-accounting',
      'building-permits': 'Mga permiso sa pagtukod',
      'business-permits': 'Mga permiso sa negosyo',
      'civil-registry': 'Rehistro sibil',
      'disaster-and-emergency': 'Katalagman ug emerhensya',
      environment: 'Kalikopan',
      'general-services': 'Kasagarang serbisyo',
      health: 'Kahimsog',
      'human-resources': 'Tawhanong kahinguhaan',
      'legislative-and-constituency': 'Lehislatibo ug konstituwente',
      'permits-and-clearances': 'Mga permiso ug klerans',
      'social-welfare': 'Kaayohan sa katilingban',
      'tax-and-assessment': 'Buhis ug pagpahamtang',
    },
    noOfficeServices: "Walay nalista nga serbisyo sa Citizen's Charter",
    emptyCategoryTitle: 'Walay serbisyo niining kategorya',
    emptyCategoryDescription:
      'Pagpili og laing kategorya o tan-awa ang tanang serbisyo.',
    emptySearchTitle: 'Walay katugmang serbisyo',
    emptySearchDescription:
      'Sulayi ang laing pulong o limpyohi ang imong mga filter.',
  },
  serviceDetail: {
    notFoundKicker: 'Wala makita ang serbisyo',
    notFoundTitle: 'Wala magamit ang napamatud-ang giya',
    notFoundDescription:
      'Kining serbisyo wala pa mapatik o wala kini sa napamatud-ang sulod sa Better Ubay.',
    back: 'Balik sa mga serbisyo',
    breadcrumbLabel: 'Breadcrumb',
    breadcrumbServices: 'Mga serbisyo',
    verificationLabel: 'Estado sa pagpamatuod:',
    keyFacts: 'Pangunang detalye',
    fee: 'Bayronon',
    whereToGo: 'Asa moadto',
    officeHours: 'Oras sa opisina',
    requirements: 'Mga kinahanglanon',
    whereToGet: 'Asa makuha',
    requirementCopies: 'Gidaghanon sa kopya',
    requirementOriginalOrPhotocopy: 'Orihinal o photocopy',
    requirementConditions: 'Mga kondisyon',
    requirementIssuingAuthority: 'Awtoridad nga nag-issue',
    whoCanApply: 'Kinsa ang makaaplay',
    classification: 'Klasipikasyon',
    transactionType: 'Matang sa transaksyon',
    cost: 'Gasto',
    confirmedFree: 'Napamatud-ang libre',
    steps: 'Mga lakang',
    stepFee: 'Bayronon',
    stepTime: 'Oras',
    clientAction: 'Aksyon sa kliyente',
    agencyAction: 'Aksyon sa ahensya',
    responsiblePersonnel: 'Responsable nga personnel',
    responsiblePersonnelShort: 'Responsable',
    feesHeading: 'Mga bayronon',
    feesTotalLabel: 'Total (sumala sa nakapatik)',
    processingTime: 'Oras sa pagproseso',
    officeContact: 'Kontak sa opisina',
    phone: 'Telepono',
    email: 'Email',
    place: 'Opisina',
    relatedServices: 'May kalabotan nga mga serbisyo',
    sources: 'Mga tinubdan',
    sourceNoteLabel: 'Nota sa tinubdan',
    pdfPageSingular: 'PDF p. {pages}',
    pdfPagePlural: 'PDF pp. {pages}',
    printedCharterPageSingular: 'Nakapatik nga charter p. {pages}',
    printedCharterPagePlural: 'Nakapatik nga charter pp. {pages}',
    extractionDate: 'Gikuha niadtong',
    verificationStatus: 'Estado sa pagpamatuod',
    officeConfirmation: 'Kumpirmasyon sa opisina',
    verificationNote: 'Nota sa pagpamatuod',
    review: 'Pagsusi',
    lastReviewed: 'Kataposang gisusi',
    reviewedBy: 'Gisusi ni',
    suggestCorrection: 'Magsugyot og koreksyon',
    reportCorrection: 'Ireport ang koreksyon',
    unreviewedGuideNotice:
      'Kining giya gipakita sa Iningles tungod kay wala pa ang gisusi nga bersiyon sa Cebuano.',
  },
  governmentPage: {
    kicker: 'Gobyerno',
    title: 'Mga opisina sa munisipyo ug pampublikong opisyal',
    description:
      'Napamatud-ang rekord sa pampublikong opisina, termino sa opisyal, ug impormasyon sa kontak nga dunay tinubdan para sa Ubay, Bohol.',
    officesHeading: 'Mga opisina',
    officesEmptyTitle: 'Wala pa napamatud-ang opisina',
    officesEmptyDescription:
      'Wala pa magpatik ang Better Ubay og napamatud-ang rekord sa opisina. Susiha ang opisyal nga mga channel sa munisipyo o ireport ang opisina nga dunay tinubdan.',
    addressNotVerified: 'Wala pa mapamatud-i ang adres',
    charterOfficesHeading: "Direktoryo sa opisina sa Citizen's Charter",
    additionalOfficesHeading: 'Dugang nga opisina ug seksyon sa serbisyo',
    additionalOfficesDescription:
      "Kini nga mga rekord gikan sa mga seksyon sa serbisyo sa Citizen's Charter o independenteng opisyal nga tinubdan; dili kini lahi nga entry sa katapusang direktoryo sa opisina sa Charter.",
    officialsHeading: 'Mga pampublikong opisyal',
    officialsEmptyTitle: 'Wala pa napamatud-ang opisyal',
    officialsEmptyDescription:
      'Wala pa magpatik ang Better Ubay og napamatud-ang rekord sa opisyal. Susiha ang opisyal nga mga channel sa munisipyo o ireport ang opisyal nga dunay tinubdan.',
    action: 'Ireport ang nawala o lipas na nga impormasyon',
    sbMembersHeading: 'Sangguniang Bayan Members',
    exOfficioSbMembersHeading: 'Ex-Officio Sangguniang Bayan Members',
    officialOffice: 'Opisina',
    officialCommitteeChairmanship: 'Pagkaulo',
    officialTermStart: 'Pagsugod sa termino',
    officialTermEnd: 'Katapusan sa termino',
    officialSources: 'Mga tinubdan',
  },
  officeDetail: {
    notFoundKicker: 'Wala makita ang opisina',
    notFoundTitle: 'Wala magamit ang napamatud-ang opisina',
    notFoundDescription:
      'Kining opisina wala pa mapatik o wala kini sa napamatud-ang sulod sa Better Ubay.',
    back: 'Balik sa mga opisina',
    kicker: 'Opisina sa munisipyo',
    verificationLabel: 'Estado sa pagpamatuod:',
    contactDetails: 'Mga detalye sa kontak',
    address: 'Adres',
    phone: 'Telepono',
    email: 'Email',
    website: 'Website',
    parentOffice: 'Opisina nga ginikanan',
    directoryListing: 'Tinubdan sa direktoryo',
    charterDirectory: "Direktoryo sa opisina sa Citizen's Charter",
    charterServiceSection:
      "Mga seksyon sa serbisyo sa Citizen's Charter (wala sa katapusang direktoryo sa opisina)",
    independent:
      "Independenteng tinubdan (wala sa direktoryo sa opisina sa Citizen's Charter)",
    officeConfirmation: 'Kumpirmasyon sa opisina',
    verificationNote: 'Nota sa pagpamatuod',
    extractionDate: 'Gikuha niadtong',
    relatedServices: 'Giya sa serbisyo gikan niini nga opisina',
    noRelatedServices: "Walay nalista nga serbisyo sa Citizen's Charter",
    publicServicesHeading: 'Mga serbisyo sa publiko',
    staffServicesHeading: 'Mga serbisyo para sa LGU staff',
    barangayServicesHeading: 'Mga serbisyo para sa mga barangay',
    sources: 'Mga tinubdan',
    pdfPageSingular: 'PDF p. {pages}',
    pdfPagePlural: 'PDF pp. {pages}',
    printedCharterPageSingular: 'Nakapatik nga charter p. {pages}',
    printedCharterPagePlural: 'Nakapatik nga charter pp. {pages}',
    review: 'Pagsusi',
    lastReviewed: 'Kataposang gisusi',
    reviewedBy: 'Gisusi ni',
    reviewCycle: 'Siklo sa pagsusi',
    suggestCorrection: 'Magsugyot og koreksyon',
  },
  barangaysPage: {
    kicker: 'Gobyerno',
    title: 'Mga barangay sa Ubay',
    description:
      'Napamatud-ang rekord sa barangay nga dunay reperensiya sa Philippine Standard Geographic Code (PSGC) ug impormasyon sa Punong Barangay para sa Ubay, Bohol.',
    emptyTitle: 'Wala pa napamatud-ang barangay',
    emptyDescription:
      'Wala pa magpatik ang Better Ubay og napamatud-ang rekord sa barangay. Susiha ang opisyal nga mga channel sa munisipyo o ireport ang barangay nga dunay tinubdan.',
    action: 'Ireport ang nawala o lipas na nga impormasyon',
    cardMeta: 'PSGC {psgcCode} · {municipality}',
    captainLabel: 'Punong Barangay',
    phoneLabel: 'Telepono',
    termLabel: 'Termino',
    viewDetails: 'Tan-awa ang detalye sa barangay',
  },
  barangayDetail: {
    notFoundKicker: 'Wala makita ang barangay',
    notFoundTitle: 'Wala magamit ang napamatud-ang barangay',
    notFoundDescription:
      'Kining barangay wala pa mapatik o wala kini sa napamatud-ang sulod sa Better Ubay.',
    back: 'Balik sa mga barangay',
    kicker: 'Barangay',
    verificationLabel: 'Estado sa pagpamatuod:',
    detailsHeading: 'Detalye sa barangay',
  psgcCode: 'Kodigo sa PSGC',
  municipality: 'Munisipyo',
  captainLabel: 'Punong Barangay',
  phoneLabel: 'Telepono',
  termLabel: 'Termino',
  sources: 'Mga tinubdan',
  review: 'Pagsusi',
  lastReviewed: 'Kataposang gisusi',
  reviewedBy: 'Gisusi ni',
  reviewCycle: 'Siklo sa pagsusi',
  demographyHeading: 'Populasyon ug yuta',
  population2024: 'Populasyon 2024',
  populationCardReference: 'PSA 2024 POPCEN · 1 Hulyo 2024',
  landAreaCardReference: 'Bohol PPDO · Land Classification – Ubay',
  censusReferenceDate: 'Petsa sa reperensya sa census',
  urbanRural: 'Urban/rural',
  urban: 'Urban',
  rural: 'Rural',
  correspondenceCode: 'Correspondence code',
  landArea: 'Area sa yuta',
  populationSource:
    'Populasyon: Philippine Statistics Authority, 2024 Census of Population (niadtong Hulyo 1, 2024).',
  landSource:
    'Area sa yuta: Bohol Provincial Planning and Development Office (PPDO), Land Classification – Ubay, 2nd District.',
  mapKicker: 'Geograpikong utlanan',
  mapTitle: '{barangayName} mapa sa utlanan',
  mapBadge: 'Interaktibo nga mapa sa utlanan',
  mapAriaLabel: 'Interaktibo nga mapa sa utlanan sa {barangayName} sa Ubay, Bohol',
  mapSelectedLabel: 'Napili nga barangay',
  mapLegendLabel: 'Legend sa mapa',
  mapLegendSelected: 'Napili nga barangay',
  mapLegendNeighbor: 'Kasikbit nga barangay',
  mapLoading: 'Ginakarga ang mapa sa utlanan sa barangay…',
  mapCaption:
    'Pinasimple nga mga linya sa utlanan para sa konteksto sa heograpiya (PSGC {psgcQuarter}, {resolution} nga pagpasimple). Dili opisyal nga survey boundary o sukod sa yuta.',
  mapNote:
    'Ang mga linya sa utlanan gipasimple para sa konteksto sa heograpiya lamang. Ang area nga nakalkulo sa GIS wala gigamit isip opisyal nga sukod sa yuta sa gobyerno.',
  mapAttributionBoundaries:
    'Mga utlanan: NAMRIA ug PSA pinaagi sa OCHA COD-AB (CC BY-IGO), gipasimple sa',
  mapAttributionTiles: 'Mga tile sa mapa:',
  mapFallbackNotice:
    'Wala makarga ang interaktibo nga mapa sa utlanan para sa {barangayName}. Temporaryong wala available ang datos sa utlanan o mga resource sa mapa.',
  mapGeometryUnavailable:
    'Wala pa napamatud-i nga geograpikong utlanan para sa {barangayName}.',
  mapFallbackCaption:
    'Wala available ang interaktibo nga mapa sa utlanan para niini nga barangay. Ang mga detalye sa barangay niini nga panid gikan sa rekord sa barangay.',
  suggestCorrection: 'Magsugyot og koreksyon',
},
  directory: {
    news: {
      kicker: 'Lokal nga pahibalo',
      title: 'Mga pampublikong anunsyo',
      description:
        'Dili pa andam kini nga panid para sa mga balita o pinakabag-ong update. Magpatik dinhi ang napamatud-ang advisory sa munisipyo, lokal nga pahibalo, ug update nga dunay tinubdan kung anaa na.',
      items: [
        'Mga advisory sa panahon ug katalagman',
        'Mga anunsyo sa munisipyo',
        'Mga iskedyul sa publiko',
        'Mga programa sa komunidad',
      ],
    },
    government: {
      kicker: 'Gobyerno',
      title: 'Mga opisina sa munisipyo ug pampublikong opisyal',
      description:
        'Pangitaa ang mga opisina, katungdanan, pampublikong kontak, ug opisyal nga impormasyon sa munisipyo.',
      items: [
        'Ehekutibo sa munisipyo',
        'Sangguniang Bayan',
        'MDRRMO',
        'Opisina sa kahimsog sa munisipyo',
        'Opisina sa sosyal nga kaayohan',
        'Direktoryo sa mga opisina',
      ],
    },
    transparency: {
      kicker: 'Katin-aw',
      title: 'Mga publikong rekord ug pagkamay-kaakohan',
      description:
        'Usa ka gipahinungod nga dapit para sa mga badyet, pagpamalit, report sa audit, ordinansa, resolusyon, ug mga dokumento sa tinubdan.',
      items: [
        'Tinuig nga badyet',
        'Pahibalo sa pagpamalit',
        'Gi-audit nga report sa pinansya',
        'Mga ordinansa ug resolusyon',
        'Pampublikong katingbanan sa pinansya',
      ],
    },
    about: {
      kicker: 'Mahitungod sa Better Ubay',
      title:
        'Usa ka portal sa impormasyon sa publiko nga gitukod sa komunidad',
      description:
        'Ang Better Ubay usa ka dili opisyal, independenteng portal sa komunidad. Dili kini mopuli sa mga opisina sa munisipyo o opisyal nga channel sa gobyerno.',
      items: [
        'Independente nga impormasyon sa publiko',
        'Mga link ngadto sa opisyal nga tinubdan',
        'Koreksyon ug feedback sa tinubdan',
        'Abli ug accessible nga disenyong sibiko',
      ],
    },
  },
  transparencyPage: {
    kicker: 'Katin-aw',
    title: 'Mga publikong dokumento ug rekord',
    description:
      'Susiha ang mga napamatud-ang badyet, pahibalo sa pagpamalit, report, ordinansa, ug uban pang publikong rekord kauban ang ilang mga tinubdan.',
    emptyTitle: 'Wala pa napamatud-ang publikong dokumento',
    emptyDescription:
      'Wala pa magpatik ang Better Ubay og napamatud-ang publikong dokumento. Susiha ang opisyal nga mga channel sa munisipyo o ireport ang rekord nga dunay tinubdan.',
    action: 'Ireport ang nawala o lipas na nga impormasyon',
    filtersAriaLabel: 'I-filter ang mga publikong dokumento',
    documentType: 'Uri sa dokumento',
    fiscalYear: 'Tuig sa piskal',
    office: 'Opisina',
    allDocumentTypes: 'Tanang uri sa dokumento',
    allFiscalYears: 'Tanang tuig sa piskal',
    allOffices: 'Tanang opisina',
    clearFilters: 'Tangtanga ang mga filter',
    shownSingular: '{count} ka dokumento ang gipakita',
    shownPlural: '{count} ka dokumento ang gipakita',
    emptyFilteredTitle: 'Walay dokumento nga mohaum niining mga filter',
    emptyFilteredDescription:
      'Sulayi ang laing uri sa dokumento, tuig sa piskal, o opisina.',
  },
  documentDetail: {
    notFoundKicker: 'Wala makita ang dokumento',
    notFoundTitle: 'Wala magamit ang napamatud-ang dokumento',
    notFoundDescription:
      'Kining dokumento wala pa mapatik o wala kini sa napamatud-ang sulod sa Better Ubay.',
    back: 'Balik sa katin-aw',
    verificationLabel: 'Estado sa pagpamatuod:',
    detailsHeading: 'Detalye sa dokumento',
    documentType: 'Uri sa dokumento',
    publisher: 'Tigpatik',
    fiscalYear: 'Tuig sa piskal',
    documentDate: 'Petsa sa dokumento',
    office: 'Opisina',
    fileFormat: 'Format sa file',
    fileSize: 'Gidak-on sa file',
    documentFile: 'File sa dokumento',
    openDocument: 'Ablihi ang dokumento',
    copyDisclaimer:
      'Kopya sa dokumento sa LGU; susiha sa opisina para sa mga pag-usab',
    sources: 'Mga tinubdan',
    review: 'Pagsusi',
    lastReviewed: 'Kataposang gisusi',
    reviewedBy: 'Gisusi ni',
    reviewCycle: 'Siklo sa pagsusi',
    suggestCorrection: 'Magsugyot og koreksyon',
  },
  aboutPage: {
    kicker: 'Mahitungod sa Better Ubay',
    title: 'Usa ka portal sa impormasyon sa publiko nga gitukod sa komunidad',
    description:
      'Ang Better Ubay usa ka dili opisyal, independenteng portal sa komunidad. Dili kini mopuli sa mga opisina sa munisipyo o opisyal nga channel sa gobyerno.',
    purposeTitle: 'Katuyoan',
    purposeBody:
      'Ang portal nag-organisar sa pampublikong impormasyon aron mas dali nga makita sa mga molupyo ang giya sa serbisyo, konteksto sa gobyerno, mga pahibalo, ug mga rekord sa pagkamay-kaakohan.',
    independenceTitle: 'Independensya',
    independenceBody:
      'Ang Better Ubay gipadagan sa komunidad. Wala kini kalabotan o awtoridad nga magrepresentar sa Munisipyo sa Ubay, gobyerno probinsyal, o gobyerno nasyonal gawas kung kana nga relasyon tin-aw nga gipahayag ug napamatud-an.',
    beforeActingTitle: 'Sa wala pa molihok',
    beforeActingBody:
      'Kumpirmaha ang mga kinahanglanon, bayranan, iskedyul, kontak sa opisina, ug impormasyon sa emerhensya sa publikong opisina nga may katungdanan.',
  },
  sourcesPage: {
    kicker: 'Tinubdan ug gigikanan',
    title: 'Giunsa pagtino ang tinubdan sa napublikong impormasyon',
    description:
      'Walay rekord sibiko nga angay mapatik nga walay masubay nga tinubdan.',
    publishedSourcesTitle: 'Mga napublikong tinubdan',
    publishedSourcesBody:
      'Wala pa mapatik nga opisyal nga rekord sa tinubdan. Pamatud-i ang mga kamatuoran sibiko pinaagi sa opisina sa munisipyo o nasyonal nga pampublikong opisina nga may katungdanan.',
    sourceRequirementsTitle: 'Mga kinahanglanon sa tinubdan',
    sourceRequirementsBody:
      'Ang mga napublikong rekord angay mag-ila sa magpapatik sa tinubdan, orihinal nga dokumento o panid, petsa sa dokumento, petsa sa pagkuha, tigsusi, petsa sa pagsusi, ug siklo sa pagsusi.',
    logoMapTitle: 'Pag-ila sa tinubdan sa mapa sa logo',
    logoMapLead:
      'Utlanan sa mapa: datos sa NAMRIA ug Philippine Statistics Authority (PSA), CC BY-IGO 3.0, pinaagi sa ',
    logoMapTail:
      ' (MIT). Gipasimple ug giusab ang estilo para sa Better Ubay. Dili sakop sa lisensya sa Better Ubay nga MIT kining bahin sa mapa.',
    externalServicesTitle: 'Mga serbisyo sa gawas',
    externalServicesBody:
      'Ang mga hulagway sa mapa gikan sa OpenStreetMap. Ang impormasyon sa panahon gikan sa Open-Meteo ug dili kini opisyal nga pasidaan sa katalagman.',
  },
  correctionsPage: {
    kicker: 'Mga koreksyon',
    title: 'Ireport ang sayop o lipas na nga impormasyon',
    description:
      'Ang tin-aw nga ebidensya sa tinubdan makatabang sa mga tigsusi sa pagtul-id sa pampublikong impormasyon nga luwas.',
    beforeSubmittingTitle: 'Sa wala pa isumite',
    beforeSubmittingBody:
      'Ilakip ang panid, ang sayop nga pahayag, ang gisugyot nga koreksyon, ug link o kopya sa opisyal nga tinubdan.',
    submissionStatusTitle: 'Estado sa pagsumite',
    submissionStatusBody:
      'I-email ang mga koreksyon sa adres sa ubos. Para lamang kini sa pagtul-id sa impormasyon sa Better Ubay, dili sa feedback o reklamo ngadto sa gobyerno. Ayaw ipadala ang pribadong personal nga impormasyon o sensitibong dokumento sa pag-ila.',
    correctionsEmailLabel: 'Email para sa mga koreksyon',
    emergencyConcernsTitle: 'Mga alalahanin sa emerhensya',
    emergencyConcernsBody:
      'Dili magproseso ang Better Ubay og mga hangyo sa emerhensya. Gamita ang opisyal nga numero sa emerhensya ug ang lokal nga opisina sa katalagman nga may katungdanan.',
    emergencyConcernsLink: 'Tan-awa ang mga kontak sa emerhensya',
  },
  feedbackPage: {
    kicker: 'Feedback ug mga reklamo sa lungsoranon',
    title: 'Feedback ug mga reklamo',
    description:
      "Opisyal nga giya sa Citizen's Charter para sa pagpadala og feedback o pagpasaka og reklamo sa Munisipyo sa Ubay.",
    sourceNote:
      "Tinubdan: LGU Ubay Citizen's Charter, Revised 2023 Edition — PDF pp. 173–174 (nakapatik pp. 171–172).",
    noticeTitle: 'Importanteng pahibalo',
    noticeBody:
      "Ang Better Ubay usa ka dili opisyal nga portal nga gipadagan sa komunidad. Kini nga panid nagkuha lamang sa opisyal nga proseso sa Citizen's Charter; wala magdawat o magproseso ang Better Ubay og feedback o reklamo alang sa LGU, ug walay nakakonektar nga porma sa pagsumite dinhi. Para sa mga koreksyon sa datos niini nga website, gamita ang panid sa Mga Koreksyon.",
    correctionsLink: 'Adto sa Mga Koreksyon',
    feedbackTitle: 'Feedback sa Lungsoranon',
    feedbackHowTitle: 'Unsaon pagpadala og feedback',
    feedbackHow:
      'Sulati ang Client Feedback Form ug ihulog kini sa drop box nga nahimutang sa Ground Floor, Municipal Hall, Ubay, Bohol.',
    feedbackProcessingTitle: 'Unsaon pagproseso sa feedback',
    feedbackProcessing: [
      'Kada Biyernes, ablihan sa Municipal Human Resource Management and Development Office ang drop box ug tipunon ang tanang feedback nga gisumite.',
      'Ang feedback nga kinahanglan og tubag ipasa sa mga opisina nga may kalabotan, ug kinahanglan sila motubag sulod sa tulo (3) ka adlaw gikan sa pagdawat sa feedback.',
      'Ang tubag sa opisina nga may kalabotan ipasabot dayon sa lungsoranon.',
    ],
    feedbackContactLabel: 'Mga pangutana ug follow-up sa feedback',
    complaintsTitle: 'Mga Reklamo',
    complaintHowTitle: 'Unsaon pagpasaka og reklamo',
    complaintHow:
      'Sulati ang Client Complaint Form ug ihulog kini sa drop box nga nahimutang sa Ground Floor, Municipal Hall, Ubay, Bohol. Mahimo usab ipasaka ang reklamo pinaagi sa email ug telepono. Siguroha nga ihatag ang mosunod nga impormasyon:',
    complaintInfo: [
      'Ngalan sa tawo nga gireklamo',
      'Insidente',
      'Ebidensya',
    ],
    complaintProcessingTitle: 'Unsaon pagproseso sa mga reklamo',
    complaintProcessing: [
      'Ang gitudlo nga Complaints Officer mag-abli sa complaint drop box kada adlaw ug motimbang-timbang sa matag reklamo.',
      'Pagkahuman sa pagtimbang-timbang, sugdan sa gitudlo nga Complaints Officer ang imbestigasyon ug ipasa ang reklamo sa opisina nga may kalabotan para sa ilang katin-awan.',
      'Maghimo ang Complaints Officer og report pagkahuman sa imbestigasyon ug isumite kini sa Municipal Mayor para sa angay nga aksyon.',
      'Ihatag sa Complaints Officer ang feedback sa kliyente.',
    ],
    complaintContactLabel: 'Mga pangutana ug follow-up sa reklamo',
    externalChannelsTitle: 'Ubang opisyal nga channel sa reklamo nga nalista sa Charter',
    artaLabel: 'ARTA',
    artaEmail: 'complaints@arta.gov.ph',
    artaPhone: '8478-5093',
    pccLabel: 'PCC',
    pccPhone: '8888',
    ccbLabel: 'CCB',
    ccbPhone: '0908-881-6565 (SMS)',
    contactNote:
      "Gikopya ang mga detalye sa kontak sumala sa nakapatik sa Citizen's Charter PDF pp. 173–174 (nakapatik pp. 171–172). Kumpirmaha ang kasamtangang detalye sa opisina.",
  },
  privacyPage: {
    kicker: 'Pribasiya',
    title: 'Pribasiya ug mga koneksyon sa gawas',
    description:
      'Kini nga panid naghulagway sa kasamtangang panggawi sa pribasiya sa publikong website.',
    analyticsTitle: 'Analytics',
    analyticsBody:
      'Wala magpadagan ang Better Ubay og serbisyo sa analytics sa mga bisita sa kasamtangang implementasyon.',
    mapWeatherTitle: 'Mapa ug panahon',
    mapWeatherBody:
      'Ang mga tile sa mapa mahimong i-request gikan sa OpenStreetMap. Ang mga koordinasyon sa panahon ug usa ka suportang hangyo mahimong ipadala sa Open-Meteo. Ang imong browser mahimong magpadala usab og normal nga impormasyon sa network ug pribasiya niadtong mga provider.',
    personalInformationTitle: 'Personal nga impormasyon',
    personalInformationBody:
      'Ayaw isumite ang pribadong personal nga impormasyon pinaagi niini nga website samtang wala pa maimplementar ang gisusi nga channel sa pagsumite.',
  },
  accessibilityPage: {
    kicker: 'Aksesibilidad',
    title: 'Saad sa aksesibilidad',
    description:
      'Ang Better Ubay nagtinguha nga makahatag og magamit nga kasinatian sa impormasyon sibiko para sa lainlaing mga molupyo.',
    standardsTitle: 'Mga sumbanan',
    standardsBody:
      'Ang interface angay mosunod sa mga gawi sa WCAG 2.2 AA, lakip ang pag-access pinaagi sa keyboard, makita nga focus, istrukturang semantiko, mabasa nga contrast, ug paggamit sa mobile gikan sa 360 ka pixel ang gilapdon.',
    keyboardTitle: 'Kasamtangang mga feature sa keyboard',
    keyboardBody:
      'Ang site adunay skip link, semantikong nabigasyon, suporta sa pagpahiuli sa ruta, ug makita nga estilo sa keyboard focus.',
    reportBarrierTitle: 'Ireport ang babag',
    reportBarrierBody:
      'Ang feedback sa aksesibilidad mahimong andamon para sa umaabot nga channel sa mga koreksyon ug aksesibilidad. Ayaw ilakip ang pribadong personal nga detalye.',
  },
  emergencyPage: {
    kicker: 'Impormasyon sa emerhensya',
    title: 'Daling makakuha og tabang',
    description:
      'I-tap ang numero sa telepono aron motawag. Ang Better Ubay dili magpatik og wala mapamatud-ang lokal nga numero sa emerhensya.',
    call: 'Tawagi ang {phone}',
    nationalHotline: 'Nasyonal nga hotline',
    verifiedLocalContact: 'Napamatud-ang lokal nga kontak',
    sourcesLabel: 'Mga tinubdan sa gobyerno',
    verificationLabel: 'Estado sa pagpamatuod:',
    lastReviewedLabel: 'Kataposang gisusi:',
    reviewPending: 'Naghulat pa sa pagsusi',
    reviewPreviewKicker: 'Pagrepaso sa development',
    reviewPreviewTitle: 'Mga kandidatong lokal ug probinsyal nga kontak',
    reviewPreviewNotice:
      'Preview ra kini para sa pagrepaso sa development. Wala pa mapamatud-i ang mga numero, dili kini ipakita sa production, ug ayaw kini gamita sa pagtawag og tabang. Susiha ang matag numero sa responsableng opisina sa dili pa ipatik.',
    reviewSourceLinkMissing: 'wala gihatag ang link sa tinubdan',
    localVerificationStatus: 'Gisusi pa ang mga lokal nga kontak',
    localUnverifiedTitle: 'Mga lokal nga kontak sa emerhensya',
    localUnverifiedDescription:
      'Gisusi pa ang mga lokal nga numero pinaagi sa kasamtangang mga tinubdan ug wala pa kini gilista. Para sa dinaliang emerhensya, tawagi ang 911.',
    localUnverifiedAction: 'Ireport ang kontak sa emerhensya nga dunay tinubdan',
  },
  searchPage: {
    kicker: 'Pagpangita',
    title: 'Pangitaa ang napamatud-ang impormasyon',
    description:
      'Pangitaa ang mga panid sa Better Ubay ug mga napatik nga giya sa serbisyo. Ang mga resulta adunay direktang link ngadto sa sulod nga dunay tinubdan niini nga site.',
    loadingStatus: 'Nagkarga sa index sa pagpangita…',
    unavailableStatus:
      'Dili magamit ang pagpangita karon. Padagana ang production build aron makamugna og index sa pagpangita.',
    idleStatus:
      'Isulod ang pulong o hugpong sa mga pulong aron mangita sa mga napamatud-ang panid ug giya sa serbisyo.',
    searchingStatus: 'Nangita sa “{query}”…',
    noResultsStatus: 'Wala’y resulta nga nakit-an para sa “{query}”.',
    resultSingular: '{count} ka resulta para sa “{query}”.',
    resultPlural: '{count} ka resulta para sa “{query}”.',
    resultsServicesHeading: 'Mga serbisyo',
    resultsOfficesHeading: 'Mga opisina',
    resultsBarangaysHeading: 'Mga barangay',
    resultsPagesHeading: 'Mga panid',
    suggestionsLabel: 'Mga sugyot sa pagpangita',
    suggestionsAvailableSingular:
      '{count} ka sugyot ang magamit. Gamita ang pataas ug paubos nga arrow key aron pagpili.',
    suggestionsAvailablePlural:
      '{count} ka sugyot ang magamit. Gamita ang pataas ug paubos nga arrow key aron pagpili.',
    formLabel: 'Pangitaa ang mga panid ug giya sa serbisyo',
    placeholder: 'Sulayi ang “emerhensya”, “serbisyo”, o “pribasiya”',
    hint: 'Nagpangita sa mga napamatud-ang panid ug napatik nga giya sa serbisyo sa Better Ubay.',
    noResultsTitle: 'Walay resulta nga nakit-an',
    noResultsDescription:
      'Walay napamatud-ang panid nga mohaum sa “{query}”. Sulayi ang laing pulong o tan-awa ang direktoryo sa serbisyo.',
    browseServices: 'Tan-awa ang mga serbisyo',
  },
  notFoundPage: {
    kicker: 'Sayop 404',
    title: 'Wala makita ang panid',
    description:
      'Ang panid mahimong gibalhin o sayop ang adres. Mahimo kang mobalik sa pangunang panid sa Better Ubay.',
    back: 'Balik sa pangunang panid',
  },
};
