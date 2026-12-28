import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPublishedOfficials } from '../src/data/loaders';
import {
  findPunongBarangay,
  formatPublicOfficialName,
  isMunicipalOfficial,
  mapPunongBarangays,
} from '../src/data/officials';

const sharedOfficial = {
  status: 'published',
  verification: 'official',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
  officeId: 'fake-office',
  barangayId: null,
  position: 'Fake Position',
  phone: null,
  termStart: '2025-07-01',
  termEnd: null,
  termText: null,
  holdover: false,
} as const;

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-officials-'));
  await mkdir(join(root, 'content/officials'), { recursive: true });
  return root;
}

describe('public official name formatting', () => {
  it('formats uploaded names with honorific and middle initial', () => {
    expect(formatPublicOfficialName('Reyes, Constantino Henson')).toBe(
      'Hon. Constantino, H., Reyes'
    );
    expect(formatPublicOfficialName('Fuentes, Kim Geronimo Boyles')).toBe(
      'Hon. Kim Geronimo, B., Fuentes'
    );
    expect(formatPublicOfficialName('Delima, Daniel II Rodriguez')).toBe(
      'Hon. Daniel, R., Delima II'
    );
    expect(formatPublicOfficialName('Gavas, Facundo Jr Dela Peña')).toBe(
      'Hon. Facundo, D., Gavas Jr'
    );
    expect(formatPublicOfficialName('Revilla, Glaiza Mae Atuel')).toBe(
      'Hon. Glaiza Mae, A., Revilla'
    );
    expect(formatPublicOfficialName('Entero, Vincent Maximillian Tulang')).toBe(
      'Hon. Vincent Maximillian, T., Entero'
    );
  });
});

describe('published officials', () => {
  it('returns no officials when the content directory is empty', async () => {
    const root = await makeRoot();
    try {
      await expect(loadPublishedOfficials(root)).resolves.toEqual([]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns only published, non-superseded officials with terms and holdover', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/officials/fake-zeta.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-zeta',
          name: 'Zeta Fake Official',
          holdover: true,
          termEnd: '2026-06-30',
        })
      );
      await writeFile(
        join(root, 'content/officials/fake-alpha.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-alpha',
          name: 'Alpha Fake Official',
        })
      );
      await writeFile(
        join(root, 'content/officials/fake-draft.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-draft',
          name: 'Draft Fake Official',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
        })
      );
      await writeFile(
        join(root, 'content/officials/fake-archived.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-archived',
          name: 'Archived Fake Official',
          status: 'archived',
        })
      );
      await writeFile(
        join(root, 'content/officials/fake-superseded.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-superseded',
          name: 'Superseded Fake Official',
          supersededBy: 'fake-alpha',
        })
      );

      const officials = await loadPublishedOfficials(root);

      expect(officials.map(official => official.id)).toEqual([
        'fake-alpha',
        'fake-zeta',
      ]);
      expect(officials[0]).toMatchObject({
        termStart: '2025-07-01',
        termEnd: null,
        holdover: false,
      });
      expect(officials[1]).toMatchObject({
        termStart: '2025-07-01',
        termEnd: '2026-06-30',
        holdover: true,
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('accepts published officials with null officeId and null termStart', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/officials/fake-unknown-term.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-unknown-term',
          name: 'Fake Unknown Term Official',
          officeId: null,
          termStart: null,
          termEnd: null,
        })
      );

      const officials = await loadPublishedOfficials(root);
      expect(officials).toHaveLength(1);
      expect(officials[0]).toMatchObject({
        id: 'fake-unknown-term',
        officeId: null,
        termStart: null,
        termEnd: null,
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('loads barangay captains with barangayId and termText', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/officials/fake-captain.json'),
        JSON.stringify({
          ...sharedOfficial,
          id: 'fake-captain',
          name: 'Captain, Fake',
          officeId: null,
          barangayId: 'fake-barangay',
          position: 'Punong Barangay',
          phone: '0900 000 0001',
          termStart: null,
          termEnd: null,
          termText: '2023 - 2028',
          holdover: true,
        })
      );

      const officials = await loadPublishedOfficials(root);
      expect(officials).toHaveLength(1);
      expect(officials[0]).toMatchObject({
        id: 'fake-captain',
        barangayId: 'fake-barangay',
        termText: '2023 - 2028',
        position: 'Punong Barangay',
        phone: '0900 000 0001',
        holdover: true,
      });
      expect(findPunongBarangay(officials, 'fake-barangay')?.id).toBe(
        'fake-captain'
      );
      expect(findPunongBarangay(officials, 'other-barangay')).toBeNull();
      expect(mapPunongBarangays(officials).get('fake-barangay')?.id).toBe(
        'fake-captain'
      );
      expect(isMunicipalOfficial(officials[0])).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
