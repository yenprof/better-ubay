import { describe, expect, it } from 'vitest';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  loadListedServiceById,
  loadListedServices,
  loadPublishedServiceById,
  loadPublishedServices,
} from '../src/data/loaders';

const sharedService = {
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
  category: 'Test fixture',
  officeId: 'fake-office',
  whoCanApply: null,
  requirements: null,
  fees: null,
  steps: null,
  processingTime: null,
} as const;

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-services-'));
  await mkdir(join(root, 'content/services'), { recursive: true });
  return root;
}

describe('published services', () => {
  it('returns no services when the content directory is empty', async () => {
    const root = await makeRoot();
    try {
      await expect(loadPublishedServices(root)).resolves.toEqual([]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns only published, non-superseded services', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/services/fake-active.json'),
        JSON.stringify({
          ...sharedService,
          id: 'fake-active',
          title: 'Fake Active Service',
        })
      );
      await writeFile(
        join(root, 'content/services/fake-draft.json'),
        JSON.stringify({
          ...sharedService,
          id: 'fake-draft',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
          title: 'Fake Draft Service',
        })
      );
      await writeFile(
        join(root, 'content/services/fake-archived.json'),
        JSON.stringify({
          ...sharedService,
          id: 'fake-archived',
          status: 'archived',
          title: 'Fake Archived Service',
        })
      );
      await writeFile(
        join(root, 'content/services/fake-superseded.json'),
        JSON.stringify({
          ...sharedService,
          id: 'fake-superseded',
          supersededBy: 'fake-active',
          title: 'Fake Superseded Service',
        })
      );

      const services = await loadPublishedServices(root);

      expect(services.map(service => service.id)).toEqual(['fake-active']);
      await expect(
        loadPublishedServiceById('fake-active', root)
      ).resolves.toMatchObject({ title: 'Fake Active Service' });
      await expect(
        loadPublishedServiceById('fake-draft', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedServiceById('fake-archived', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedServiceById('fake-superseded', root)
      ).resolves.toBeNull();

      const listed = await loadListedServices(root);
      expect(listed.map(service => service.id)).toEqual([
        'fake-active',
        'fake-draft',
      ]);
      await expect(
        loadListedServiceById('fake-draft', root)
      ).resolves.toMatchObject({ title: 'Fake Draft Service' });
      await expect(
        loadListedServiceById('fake-archived', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns null for an unknown service slug', async () => {
    const root = await makeRoot();
    try {
      await expect(
        loadPublishedServiceById('unknown-service', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
