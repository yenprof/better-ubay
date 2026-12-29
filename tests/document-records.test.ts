import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  loadCivicContent,
  loadListedDocumentById,
  loadListedDocuments,
  loadPublishedDocuments,
} from '../src/data/loaders';

const expectedDocuments = [
  {
    id: 'ubay-citizens-charter',
    filePath: 'public/documents/ubay-citizens-charter.pdf',
    fileSizeBytes: 8401348,
    documentDate: '2024-04-03',
    sourceId: 'lgu-ubay-citizens-charter',
    sourceUrl: 'http://www.lguubay.com/ARTA_CC_20240906.pdf',
  },
  {
    id: 'ubay-revenue-code-2022',
    filePath: 'public/documents/ubay-revenue-code-2022.pdf',
    fileSizeBytes: 2400555,
    documentDate: '2022-11-02',
    sourceId: 'lgu-ubay-revenue-code-2022',
    sourceUrl:
      'https://www.lguubay.com/2022-Revised-Revenue-Code-of-the-Municipality-of-Ubay-Bohol.-SP-approved.pdf',
  },
] as const;

describe('repository transparency document records', () => {
  it('keeps drafts out of published results while listing them publicly', async () => {
    await expect(loadPublishedDocuments(process.cwd())).resolves.toEqual([]);
    const listed = await loadListedDocuments(process.cwd());
    expect(listed.map(document => document.id).sort()).toEqual(
      expectedDocuments.map(document => document.id).sort()
    );
    await expect(
      loadListedDocumentById('ubay-citizens-charter', process.cwd())
    ).resolves.toMatchObject({
      id: 'ubay-citizens-charter',
      status: 'draft',
      verification: 'unverified',
    });
  });

  it('validates draft LGU documents, local files, and source metadata', async () => {
    const content = await loadCivicContent(process.cwd());

    expect(content.documents.map(document => document.id).sort()).toEqual(
      expectedDocuments.map(document => document.id).sort()
    );

    for (const expected of expectedDocuments) {
      const document = content.documents.find(
        item => item.id === expected.id
      );
      expect(document).toMatchObject({
        id: expected.id,
        status: 'draft',
        verification: 'unverified',
        sourceIds: [expected.sourceId],
        lastReviewed: null,
        reviewedBy: null,
        supersededBy: null,
        documentType: 'Ordinance',
        publisher: 'Municipality of Ubay',
        fiscalYear: null,
        officeId: null,
        fileFormat: 'PDF',
        fileSizeBytes: expected.fileSizeBytes,
        fileUrl: null,
        filePath: expected.filePath,
        documentDate: expected.documentDate,
      });

      const absolutePath = join(process.cwd(), expected.filePath);
      const fileStat = await stat(absolutePath);
      expect(document?.fileSizeBytes).toBe(fileStat.size);
      const bytes = await readFile(absolutePath);
      expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

      const source = content.sources.find(
        item => item.id === expected.sourceId
      );
      expect(source).toMatchObject({
        id: expected.sourceId,
        publisher: 'Municipality of Ubay',
        url: expected.sourceUrl,
        filePath: null,
        documentDate: expected.documentDate,
        retrievedOn: '2026-12-29',
      });
    }
  });
});
