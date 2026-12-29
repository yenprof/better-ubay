import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadEmergencyContactEntries } from '../src/data/browser/emergency';
import {
  nationalEmergencyContacts,
  selectEmergencyContactEntries,
} from '../src/data/emergencyContacts';
import { loadPublishedEmergencyContacts } from '../src/data/loaders';
import type { EmergencyContact } from '../src/domain/schemas';

const fakePublishedContact: EmergencyContact = {
  id: 'fake-local-emergency',
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 90,
  supersededBy: null,
  name: 'Fake Emergency Office',
  phone: '0000-0000',
  scope: 'Fake test fixture only',
  available24Hours: true,
  secondaryReviewRequired: true,
};

describe('emergency contacts', () => {
  it('puts 911 first, 8888 second, then verified local contacts', () => {
    const entries = selectEmergencyContactEntries([fakePublishedContact]);

    expect(nationalEmergencyContacts.map(contact => contact.phone)).toEqual([
      '911',
      '8888',
    ]);
    expect(nationalEmergencyContacts[1]?.name).toBe(
      "Citizens' Complaint Hotline"
    );
    expect(nationalEmergencyContacts.map(contact => contact.humanReviewPending))
      .toEqual([true, true]);
    expect(
      nationalEmergencyContacts.every(contact => contact.sources.length > 0)
    ).toBe(true);
    expect(entries.map(entry => entry.phone)).toEqual([
      '911',
      '8888',
      '0000-0000',
    ]);
    expect(entries.slice(0, 2).every(entry => entry.national)).toBe(true);
    expect(entries[2]?.humanReviewPending).toBe(false);
  });

  it('excludes draft, archived, unverified, superseded, and unreviewed contacts', () => {
    const unsafeContacts: EmergencyContact[] = [
      {
        ...fakePublishedContact,
        id: 'fake-draft',
        phone: '0000-0001',
        status: 'draft',
      },
      {
        ...fakePublishedContact,
        id: 'fake-archived',
        phone: '0000-0004',
        status: 'archived',
      },
      {
        ...fakePublishedContact,
        id: 'fake-unverified',
        phone: '0000-0002',
        verification: 'unverified',
      },
      {
        ...fakePublishedContact,
        id: 'fake-superseded',
        phone: '0000-0003',
        supersededBy: 'fake-replacement',
      },
      {
        ...fakePublishedContact,
        id: 'fake-unreviewed',
        phone: '0000-0005',
        reviewedBy: null,
      },
    ];

    const entries = selectEmergencyContactEntries(unsafeContacts);

    expect(entries.map(entry => entry.phone)).toEqual(['911', '8888']);
  });

  it('keeps national hotlines first when browser content is loaded', () => {
    const entries = loadEmergencyContactEntries();

    expect(entries.slice(0, 2).map(entry => entry.phone)).toEqual([
      '911',
      '8888',
    ]);
    expect(entries.some(entry => entry.id === 'pnp-ubay')).toBe(true);
    expect(entries.some(entry => entry.id === 'fire-station-ubay')).toBe(true);
  });

  it('links each published Ubay contact to its supplied agency Facebook page', () => {
    const expectedPages: Record<string, string> = {
      'boheco-ii': 'https://www.facebook.com/boheco2/',
      'coast-guard-ubay':
        'https://www.facebook.com/coastguardsubstation.ubay/',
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

    const localEntries = loadEmergencyContactEntries().filter(
      contact => !contact.national
    );

    expect(Object.keys(expectedPages)).toHaveLength(10);
    for (const [id, url] of Object.entries(expectedPages)) {
      const contact = localEntries.find(entry => entry.id === id);
      expect(contact?.sources).toEqual([
        {
          label: 'Official Facebook page',
          url,
        },
      ]);
    }
  });

  it('loads only verified published emergency contacts from content', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-emergency-'));
    try {
      await mkdir(join(root, 'content/emergency'), { recursive: true });
      await writeFile(
        join(root, 'content/emergency/fake-published.json'),
        JSON.stringify(fakePublishedContact)
      );
      await writeFile(
        join(root, 'content/emergency/fake-draft.json'),
        JSON.stringify({
          ...fakePublishedContact,
          id: 'fake-draft',
          phone: '0000-0001',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
        })
      );
      await writeFile(
        join(root, 'content/emergency/fake-archived.json'),
        JSON.stringify({
          ...fakePublishedContact,
          id: 'fake-archived',
          phone: '0000-0002',
          status: 'archived',
        })
      );
      await writeFile(
        join(root, 'content/emergency/fake-superseded.json'),
        JSON.stringify({
          ...fakePublishedContact,
          id: 'fake-superseded',
          phone: '0000-0003',
          supersededBy: 'fake-local-emergency',
        })
      );
      await writeFile(
        join(root, 'content/emergency/fake-unverified.json'),
        JSON.stringify({
          ...fakePublishedContact,
          id: 'fake-unverified',
          phone: '0000-0009',
          verification: 'unverified',
        })
      );

      await expect(loadPublishedEmergencyContacts(root)).resolves.toEqual([
        fakePublishedContact,
      ]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
