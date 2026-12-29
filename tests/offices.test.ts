import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  loadListedOfficeById,
  loadListedOffices,
  loadPublishedOfficeById,
  loadPublishedOffices,
} from '../src/data/loaders';

const sharedOffice = {
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
  address: null,
  phone: null,
  email: null,
  website: null,
  parentOfficeId: null,
  barangayIds: [],
} as const;

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-offices-'));
  await mkdir(join(root, 'content/offices'), { recursive: true });
  return root;
}

describe('published offices', () => {
  it('returns no offices when the content directory is empty', async () => {
    const root = await makeRoot();
    try {
      await expect(loadPublishedOffices(root)).resolves.toEqual([]);
      await expect(
        loadPublishedOfficeById('unknown-office', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns only published, non-superseded offices sorted by name', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/offices/fake-zeta.json'),
        JSON.stringify({
          ...sharedOffice,
          id: 'fake-zeta',
          name: 'Zeta Fake Office',
        })
      );
      await writeFile(
        join(root, 'content/offices/fake-alpha.json'),
        JSON.stringify({
          ...sharedOffice,
          id: 'fake-alpha',
          name: 'Alpha Fake Office',
        })
      );
      await writeFile(
        join(root, 'content/offices/fake-draft.json'),
        JSON.stringify({
          ...sharedOffice,
          id: 'fake-draft',
          name: 'Draft Fake Office',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
        })
      );
      await writeFile(
        join(root, 'content/offices/fake-archived.json'),
        JSON.stringify({
          ...sharedOffice,
          id: 'fake-archived',
          name: 'Archived Fake Office',
          status: 'archived',
        })
      );
      await writeFile(
        join(root, 'content/offices/fake-superseded.json'),
        JSON.stringify({
          ...sharedOffice,
          id: 'fake-superseded',
          name: 'Superseded Fake Office',
          supersededBy: 'fake-alpha',
        })
      );

      const offices = await loadPublishedOffices(root);

      expect(offices.map(office => office.id)).toEqual([
        'fake-alpha',
        'fake-zeta',
      ]);
      await expect(
        loadPublishedOfficeById('fake-alpha', root)
      ).resolves.toMatchObject({
        name: 'Alpha Fake Office',
      });
      await expect(
        loadPublishedOfficeById('fake-draft', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedOfficeById('fake-archived', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedOfficeById('fake-superseded', root)
      ).resolves.toBeNull();

      const listedOffices = await loadListedOffices(root);
      expect(listedOffices.map(office => office.id)).toEqual([
        'fake-alpha',
        'fake-draft',
        'fake-zeta',
      ]);
      await expect(
        loadListedOfficeById('fake-draft', root)
      ).resolves.toMatchObject({
        name: 'Draft Fake Office',
      });
      await expect(
        loadListedOfficeById('fake-archived', root)
      ).resolves.toBeNull();
      await expect(
        loadListedOfficeById('fake-superseded', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
