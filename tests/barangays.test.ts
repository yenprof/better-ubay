import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  loadPublishedBarangayById,
  loadPublishedBarangays,
} from '../src/data/loaders';

const sharedBarangay = {
  status: 'published',
  verification: 'official',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 365,
  supersededBy: null,
  municipality: 'Fake Municipality',
  population2024: 100,
  population2020: 90,
  urbanRural: 'rural',
  correspondenceCode: '000000001',
  landAreaHectares: 1,
} as const;

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-barangays-'));
  await mkdir(join(root, 'content/barangays'), { recursive: true });
  return root;
}

describe('published barangays', () => {
  it('returns no barangays when the content directory is empty', async () => {
    const root = await makeRoot();
    try {
      await expect(loadPublishedBarangays(root)).resolves.toEqual([]);
      await expect(
        loadPublishedBarangayById('unknown-barangay', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns only published, non-superseded barangays sorted by name', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/barangays/fake-zeta.json'),
        JSON.stringify({
          ...sharedBarangay,
          id: 'fake-zeta',
          name: 'Zeta Fake Barangay',
          psgcCode: '000000002',
        })
      );
      await writeFile(
        join(root, 'content/barangays/fake-alpha.json'),
        JSON.stringify({
          ...sharedBarangay,
          id: 'fake-alpha',
          name: 'Alpha Fake Barangay',
          psgcCode: '000000001',
        })
      );
      await writeFile(
        join(root, 'content/barangays/fake-draft.json'),
        JSON.stringify({
          ...sharedBarangay,
          id: 'fake-draft',
          name: 'Draft Fake Barangay',
          psgcCode: '000000003',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
        })
      );
      await writeFile(
        join(root, 'content/barangays/fake-archived.json'),
        JSON.stringify({
          ...sharedBarangay,
          id: 'fake-archived',
          name: 'Archived Fake Barangay',
          psgcCode: '000000004',
          status: 'archived',
        })
      );
      await writeFile(
        join(root, 'content/barangays/fake-superseded.json'),
        JSON.stringify({
          ...sharedBarangay,
          id: 'fake-superseded',
          name: 'Superseded Fake Barangay',
          psgcCode: '000000005',
          supersededBy: 'fake-alpha',
        })
      );

      const barangays = await loadPublishedBarangays(root);

      expect(barangays.map(barangay => barangay.id)).toEqual([
        'fake-alpha',
        'fake-zeta',
      ]);
      expect(barangays[0]).toMatchObject({
        name: 'Alpha Fake Barangay',
        psgcCode: '000000001',
        municipality: 'Fake Municipality',
      });
      await expect(
        loadPublishedBarangayById('fake-alpha', root)
      ).resolves.toMatchObject({
        psgcCode: '000000001',
      });
      await expect(
        loadPublishedBarangayById('fake-draft', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
