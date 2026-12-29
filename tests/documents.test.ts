import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  loadListedDocumentById,
  loadListedDocuments,
  loadPublishedDocumentById,
  loadPublishedDocuments,
} from '../src/data/loaders';

const sharedDocument = {
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 365,
  supersededBy: null,
  documentType: 'Fake report',
  publisher: 'Fake Publisher',
  fiscalYear: 2025,
  officeId: null,
  fileFormat: 'PDF',
  fileSizeBytes: 1234,
  fileUrl: 'https://example.test/fake-document.pdf',
  filePath: null,
  documentDate: '2025-01-01',
} as const;

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-documents-'));
  await mkdir(join(root, 'content/documents'), { recursive: true });
  return root;
}

describe('published documents', () => {
  it('returns no documents when the content directory is empty', async () => {
    const root = await makeRoot();
    try {
      await expect(loadPublishedDocuments(root)).resolves.toEqual([]);
      await expect(
        loadPublishedDocumentById('unknown-document', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('returns only published, non-superseded documents sorted by title', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/documents/fake-zeta.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-zeta',
          title: 'Zeta Fake Document',
        })
      );
      await writeFile(
        join(root, 'content/documents/fake-alpha.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-alpha',
          title: 'Alpha Fake Document',
        })
      );
      await writeFile(
        join(root, 'content/documents/fake-draft.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-draft',
          title: 'Draft Fake Document',
          status: 'draft',
          sourceIds: [],
          lastReviewed: null,
          reviewedBy: null,
        })
      );
      await writeFile(
        join(root, 'content/documents/fake-archived.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-archived',
          title: 'Archived Fake Document',
          status: 'archived',
        })
      );
      await writeFile(
        join(root, 'content/documents/fake-superseded.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-superseded',
          title: 'Superseded Fake Document',
          supersededBy: 'fake-alpha',
        })
      );

      const documents = await loadPublishedDocuments(root);

      expect(documents.map(document => document.id)).toEqual([
        'fake-alpha',
        'fake-zeta',
      ]);
      await expect(
        loadPublishedDocumentById('fake-alpha', root)
      ).resolves.toMatchObject({
        title: 'Alpha Fake Document',
        documentType: 'Fake report',
      });
      await expect(
        loadPublishedDocumentById('fake-draft', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedDocumentById('fake-archived', root)
      ).resolves.toBeNull();
      await expect(
        loadPublishedDocumentById('fake-superseded', root)
      ).resolves.toBeNull();

      await expect(
        loadListedDocuments(root).then(documents =>
          documents.map(document => document.id)
        )
      ).resolves.toEqual(['fake-alpha', 'fake-draft', 'fake-zeta']);
      await expect(
        loadListedDocumentById('fake-draft', root)
      ).resolves.toMatchObject({ id: 'fake-draft', status: 'draft' });
      await expect(
        loadListedDocumentById('fake-archived', root)
      ).resolves.toBeNull();
      await expect(
        loadListedDocumentById('fake-superseded', root)
      ).resolves.toBeNull();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('loads a published document with a local filePath and unknown metadata', async () => {
    const root = await makeRoot();
    try {
      await writeFile(
        join(root, 'content/documents/fake-local.json'),
        JSON.stringify({
          ...sharedDocument,
          id: 'fake-local',
          title: 'Fake Local Document',
          fiscalYear: null,
          officeId: null,
          fileFormat: null,
          fileSizeBytes: null,
          fileUrl: null,
          filePath: 'content/documents/fake-local.pdf',
          documentDate: null,
        })
      );

      await expect(
        loadPublishedDocumentById('fake-local', root)
      ).resolves.toMatchObject({
        title: 'Fake Local Document',
        filePath: 'content/documents/fake-local.pdf',
        fiscalYear: null,
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
