import type { EmergencyContact } from '../domain/schemas';
import { isPublishedRecord } from './publishFilter';

const agencyFacebookPageById: Record<string, string> = {
  'boheco-ii': 'https://www.facebook.com/boheco2/',
  'coast-guard-ubay': 'https://www.facebook.com/coastguardsubstation.ubay/',
  'fire-station-ubay': 'https://www.facebook.com/firefoxubay/',
  'mdrrmo-ubay': 'https://www.facebook.com/mdrrmoubay/',
  'pnp-ubay':
    'https://www.facebook.com/p/PNP-Ubay-Municipal-Police-Station-100069289434677/',
  'ppa-ubay': 'https://www.facebook.com/pmobohol/',
  'rhu-i-fatima': 'https://www.facebook.com/UBAYRHU1/',
  'rhu-ii-san-pascual': 'https://www.facebook.com/UBAYRURALHEALTHUNIT2/',
  'tarsier-117-ubay': 'https://www.facebook.com/TaRSIER117/',
  uwasco:
    'https://www.facebook.com/people/Uwasco-Multi-Purpose-Cooperative/61573340843859/?locale=fi_FI#',
};

export interface EmergencyContactEntry {
  id: string;
  name: string;
  phone: string;
  phones: string[];
  scope: string;
  verification: 'official' | 'community-verified';
  lastReviewed: string | null;
  available24Hours: boolean | null;
  national: boolean;
  humanReviewPending: boolean;
  sources: { label: string; url: string }[];
}

export type VerifiedEmergencyContact = EmergencyContact & {
  verification: 'official' | 'community-verified';
  lastReviewed: string;
  reviewedBy: string;
};

export const nationalEmergencyContacts: EmergencyContactEntry[] = [
  {
    id: 'national-911',
    name: 'National emergency',
    phone: '911',
    phones: ['911'],
    scope: 'National emergency hotline',
    verification: 'official',
    lastReviewed: null,
    available24Hours: null,
    national: true,
    humanReviewPending: true,
    sources: [
      {
        label: 'Philippine Government eHotlines directory',
        url: 'https://ehotlines.e.gov.ph/',
      },
    ],
  },
  {
    id: 'national-8888',
    name: "Citizens' Complaint Hotline",
    phone: '8888',
    phones: ['8888'],
    scope: 'Complaints about government offices and services',
    verification: 'official',
    lastReviewed: null,
    available24Hours: null,
    national: true,
    humanReviewPending: true,
    sources: [
      {
        label: 'Presidential Communications Office (2016)',
        url: 'https://pco.gov.ph/news_releases/govt-launches-emergency-complaints-hotlines/',
      },
      {
        label: 'Philippine Information Agency (2025)',
        url: 'https://pia.gov.ph/news/arta-urges-citizens-to-assert-right-to-timely-transparent-government-services/',
      },
    ],
  },
];

export function isVerifiedPublishedEmergencyContact(
  contact: EmergencyContact
): contact is VerifiedEmergencyContact {
  return (
    isPublishedRecord(contact) &&
    contact.verification !== 'unverified' &&
    contact.lastReviewed !== null &&
    contact.reviewedBy !== null &&
    contact.secondaryReviewRequired
  );
}

export function selectEmergencyContactEntries(
  records: EmergencyContact[]
): EmergencyContactEntry[] {
  const localContacts = records
    .filter(isVerifiedPublishedEmergencyContact)
    .map(contact => ({
      id: contact.id,
      name: contact.name,
      phone: contact.phone,
      phones: contact.phones ?? [contact.phone],
      scope: contact.scope,
      verification: contact.verification,
      lastReviewed: contact.lastReviewed,
      available24Hours: contact.available24Hours,
      national: false,
      humanReviewPending: false,
      sources: contact.sourceIds.includes('ubay-emergency-hotline-directory-2026')
        ? [
            {
              label: 'Official Facebook Page',
              url: 'https://www.facebook.com/municipalityofubay/',
            },
            {
              label: 'Emergency Hotline Reference Post',
              url: 'https://www.facebook.com/municipalityofubay/posts/pfbid02oKhUpvZD9sYGvbo3tVCjtBvg2Vgcz6LqguRKLs3SZGKxm2QuJ3UacbzJohJkGyanl?rdid=mXGdLUALJm0iBYZY#',
            },
            ...(agencyFacebookPageById[contact.id]
              ? [
                  {
                    label: 'Official Agency Facebook Page',
                    url: agencyFacebookPageById[contact.id],
                  },
                ]
              : []),
          ]
        : [],
    }))
    .sort((first, second) => first.name.localeCompare(second.name));

  return [...nationalEmergencyContacts, ...localContacts];
}
