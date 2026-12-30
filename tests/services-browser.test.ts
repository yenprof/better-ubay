import { describe, expect, it } from 'vitest';
import {
  loadPopularServices,
  loadPublishedServiceById,
} from '../src/data/browser/popularServices';
import type { Service } from '../src/domain/schemas';

const publishedService = {
  id: 'fake-published',
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
  title: 'Fake Published Service',
  category: 'Test fixture',
  officeId: 'fake-office',
  whoCanApply: null,
  requirements: null,
  fees: null,
  steps: null,
  processingTime: null,
} as Service;

const draftService = {
  ...publishedService,
  id: 'fake-draft',
  status: 'draft',
  verification: 'unverified',
  sourceIds: [],
  lastReviewed: null,
  reviewedBy: null,
  title: 'Fake Draft Service',
} as Service;

const archivedService = {
  ...publishedService,
  id: 'fake-archived',
  status: 'archived',
  title: 'Fake Archived Service',
} as Service;

const modules = {
  '/content/services/fake-published.json': async () => publishedService,
  '/content/services/fake-draft.json': async () => draftService,
  '/content/services/fake-archived.json': async () => archivedService,
  '/content/services/fake-a.json': async () => ({
    ...publishedService,
    id: 'fake-a',
    title: 'Fake A Service',
  }),
  '/content/services/fake-b.json': async () => ({
    ...publishedService,
    id: 'fake-b',
    title: 'Fake B Service',
  }),
  '/content/services/fake-c.json': async () => ({
    ...publishedService,
    id: 'fake-c',
    title: 'Fake C Service',
  }),
};

describe('browser popular services', () => {
  it('returns a published service by id', async () => {
    await expect(
      loadPublishedServiceById('fake-published', modules)
    ).resolves.toMatchObject({
      id: 'fake-published',
      title: 'Fake Published Service',
    });
  });

  it('returns null for a draft, archived, or unknown id', async () => {
    await expect(
      loadPublishedServiceById('fake-draft', modules)
    ).resolves.toBeNull();
    await expect(
      loadPublishedServiceById('fake-archived', modules)
    ).resolves.toBeNull();
    await expect(
      loadPublishedServiceById('missing-service', modules)
    ).resolves.toBeNull();
  });

  it('loads popular ids, skips unpublished services, sorts, and limits to four', async () => {
    const services = await loadPopularServices(
      ['fake-draft', 'fake-c', 'fake-a', 'missing-service', 'fake-b'],
      modules
    );

    expect(services.map(service => service.id)).toEqual([
      'fake-a',
      'fake-b',
      'fake-c',
    ]);
  });

  it('limits popular services to four', async () => {
    const modulesWithFive = {
      ...modules,
      '/content/services/fake-d.json': async () => ({
        ...publishedService,
        id: 'fake-d',
        title: 'Fake D Service',
      }),
      '/content/services/fake-e.json': async () => ({
        ...publishedService,
        id: 'fake-e',
        title: 'Fake E Service',
      }),
    };

    const services = await loadPopularServices(
      ['fake-a', 'fake-b', 'fake-c', 'fake-d', 'fake-e'],
      modulesWithFive
    );

    expect(services).toHaveLength(4);
  });
});