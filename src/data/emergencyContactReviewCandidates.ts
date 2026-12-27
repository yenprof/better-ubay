export interface EmergencyContactReviewNumber {
  number: string;
  sourceLabel: string;
  sourceUrl: string | null;
}

export interface EmergencyContactReviewCandidate {
  agency: string;
  numbers: EmergencyContactReviewNumber[];
  note: string;
}

const ubayHotlinePost =
  'https://www.facebook.com/municipalityofubay/posts/emergency-hotline-lgu-ubayin-times-of-emergency-help-is-just-one-call-awaykeep-t/1259382829555497/';

export const emergencyContactReviewCandidates: EmergencyContactReviewCandidate[] =
  [
    {
      agency: 'MDRRMO Ubay',
      numbers: [
        {
          number: '0919 075 6981',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
        {
          number: '0985 205 0852',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
      ],
      note: 'Confirm the post date and current activity. The older MDRRMO contact page lists different numbers.',
    },
    {
      agency: 'PNP Ubay Municipal Police Station',
      numbers: [
        {
          number: '0998 598 6436',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
        {
          number: '0998 598 6447',
          sourceLabel: 'User-supplied PNP directory entry (June 2022)',
          sourceUrl:
            'https://pnp.gov.ph/wp-content/uploads/2022/07/PNP-TELEPHONE-DIRECTORY-as-of-JUNE-2022.pdf',
        },
      ],
      note: 'Conflicting numbers. Confirm with the current PNP station before publishing either one.',
    },
    {
      agency: 'Ubay Fire Station (BFP)',
      numbers: [
        {
          number: '0907 290 2929',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
        {
          number: '0938 949 3441',
          sourceLabel: 'BFP R7 Ubay Fire Station profile',
          sourceUrl: 'https://www.facebook.com/share/18mrM44J2R/',
        },
        {
          number: '(038) 417 9109',
          sourceLabel: 'BFP R7 Ubay Fire Station profile',
          sourceUrl: 'https://www.facebook.com/share/18mrM44J2R/',
        },
        {
          number: '(038) 518 2064',
          sourceLabel: 'User-supplied Google Maps listing',
          sourceUrl: 'https://www.google.com/search?kgmid=%2Fg%2F11h9rvjlss',
        },
      ],
      note: 'The profile identifies 0938 949 3441 and (038) 417 9109. Confirm the other candidates and which station each serves.',
    },
    {
      agency: 'TaRSIER 117 — Ubay',
      numbers: [
        {
          number: '0919 066 0661',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
        {
          number: '0919 060 6693',
          sourceLabel: 'User-supplied Ubay Substation listing',
          sourceUrl: 'https://www.google.com/search?kgmid=%2Fg%2F11s8fvcckn',
        },
      ],
      note: 'The municipal graphic lists one Ubay TaRSIER number; confirm the additional substation number directly.',
    },
    {
      agency: 'Philippine Coast Guard — Ubay',
      numbers: [
        {
          number: '0946 235 1230',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
      ],
      note: 'Confirm the post date and current activity with the Ubay Coast Guard station.',
    },
    {
      agency: 'BOHECO II',
      numbers: [
        {
          number: '0917 305 0053',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
      ],
      note: 'Confirm the number with BOHECO II before publishing it as an active outage contact.',
    },
    {
      agency: 'UWASCO',
      numbers: [
        {
          number: '0917 118 6347',
          sourceLabel: 'User-provided hotline image (date and source unverified)',
          sourceUrl: null,
        },
      ],
      note: 'The image has no publication date or original source URL. Confirm this number with UWASCO before publishing.',
    },
    {
      agency: 'PPA Ubay',
      numbers: [
        {
          number: '0935 454 9264',
          sourceLabel: 'User-provided hotline image (date and source unverified)',
          sourceUrl: null,
        },
      ],
      note: 'The image has no publication date or original source URL. Confirm this number with the Ubay port office before publishing.',
    },
    {
      agency: 'RHU 1 — Fatima',
      numbers: [
        {
          number: '0938 943 8633',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
      ],
      note: 'Confirm the number and the health unit it reaches.',
    },
    {
      agency: 'RHU 2 — San Pascual',
      numbers: [
        {
          number: '0975 911 2089',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
        {
          number: '0919 075 6974',
          sourceLabel: 'Municipality of Ubay hotline graphic',
          sourceUrl: ubayHotlinePost,
        },
      ],
      note: 'Confirm both numbers and the health unit they reach.',
    },
    {
      agency: 'Ubay Youth Development Office',
      numbers: [
        {
          number: '0956 732 7508',
          sourceLabel: 'User-supplied LGU psychological first-aid graphic',
          sourceUrl: null,
        },
        {
          number: '0969 038 4156',
          sourceLabel: 'User-supplied LGU psychological first-aid graphic',
          sourceUrl: null,
        },
      ],
      note: 'The graphic URL was not supplied. Confirm the intended service and contacts before use.',
    },
    {
      agency: 'TaRSIER 117 — Provincial dispatch',
      numbers: [
        {
          number: '0917 510 1490',
          sourceLabel: 'User-supplied Provincial Government of Bohol advisory',
          sourceUrl: null,
        },
        {
          number: '0925 830 0117',
          sourceLabel: 'User-supplied Provincial Government of Bohol advisory',
          sourceUrl: null,
        },
        {
          number: '0949 795 5530',
          sourceLabel: 'User-supplied Provincial Government of Bohol advisory',
          sourceUrl: null,
        },
        {
          number: '(038) 501-8115',
          sourceLabel: 'User-supplied Provincial Government of Bohol advisory',
          sourceUrl: null,
        },
      ],
      note: 'The specific provincial advisory URL was not supplied; confirm the source and current status.',
    },
    {
      agency: 'PDRRMO Bohol',
      numbers: [
        {
          number: '0910 630 3108',
          sourceLabel: 'User-supplied Provincial Government of Bohol contact list',
          sourceUrl: null,
        },
        {
          number: '(038) 515-9012',
          sourceLabel: 'User-supplied Provincial Government of Bohol contact list',
          sourceUrl: null,
        },
        {
          number: '(038) 518-7034',
          sourceLabel: 'User-supplied Provincial Government of Bohol contact list',
          sourceUrl: null,
        },
      ],
      note: 'The specific provincial contact-list URL was not supplied; confirm each number with PDRRMO.',
    },
    {
      agency: 'Philippine Red Cross — Bohol Chapter',
      numbers: [
        {
          number: '143',
          sourceLabel: 'Philippine Red Cross Emergency Response Unit',
          sourceUrl: 'https://redcross.org.ph/emergency-response-unit/',
        },
        {
          number: '0907 608 8973',
          sourceLabel: 'User-supplied Provincial Government of Bohol contact list',
          sourceUrl: null,
        },
      ],
      note: 'The PRC source supports 143, not the Bohol mobile number. Confirm the local contact with the Bohol Chapter.',
    },
    {
      agency: 'Office of Civil Defense — Region VII',
      numbers: [
        {
          number: '0917 704 1070',
          sourceLabel: 'Philippine Embassy advisory (December 2021)',
          sourceUrl:
            'https://www.philippine-embassy.org.sg/wp-content/uploads/AD2021-264-dated-20-December-2021.pdf',
        },
        {
          number: '0939 931 8671',
          sourceLabel: 'User-supplied Provincial Government of Bohol contact list',
          sourceUrl: null,
        },
      ],
      note: 'The available OCD VII advisory is from 2021. Confirm current contacts directly with OCD Region VII.',
    },
  ];
