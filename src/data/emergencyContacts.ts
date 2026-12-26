import type { EmergencyContact } from '../domain/schemas';
import { isPublishedRecord } from './publishFilter';

export interface EmergencyContactEntry {
  id: string;
  name: string;
  phone: string;
  scope: string;
  verification: 'official' | 'community-verified';
  lastReviewed: string | null;
  available24Hours: boolean | null;
  national: boolean;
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
    scope: 'National emergency hotline',
    verification: 'official',
    lastReviewed: null,
    available24Hours: null,
    national: true,
  },
  {
    id: 'national-8888',
    name: 'Citizens Complaint Center',
    phone: '8888',
    scope: 'National complaint and concern hotline',
    verification: 'official',
    lastReviewed: null,
    available24Hours: null,
    national: true,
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
      scope: contact.scope,
      verification: contact.verification,
      lastReviewed: contact.lastReviewed,
      available24Hours: contact.available24Hours,
      national: false,
    }))
    .sort((first, second) => first.name.localeCompare(second.name));

  return [...nationalEmergencyContacts, ...localContacts];
}
