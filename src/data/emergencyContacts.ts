import type { EmergencyContact } from '../domain/schemas';
import { isPublishedRecord } from './publishFilter';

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
          ]
        : [],
    }))
    .sort((first, second) => first.name.localeCompare(second.name));

  return [...nationalEmergencyContacts, ...localContacts];
}
