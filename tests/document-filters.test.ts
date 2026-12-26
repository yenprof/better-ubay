import { describe, expect, it } from 'vitest';
import {
  allDocumentFilters,
  filterDocuments,
} from '../src/domain/documentFilters';
import type { PublicDocument } from '../src/domain/schemas';

const baseDocument: PublicDocument = {
  id: 'fake-document',
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 365,
  supersededBy: null,
  title: 'Fake document',
  documentType: 'Fake report',
  publisher: 'Fake Publisher',
  fiscalYear: 2025,
  officeId: null,
  fileFormat: 'PDF',
  fileSizeBytes: 1234,
  fileUrl: 'https://example.test/fake-document.pdf',
  filePath: null,
  documentDate: '2025-01-01',
};

function makeDocument(overrides: Partial<PublicDocument>): PublicDocument {
  return { ...baseDocument, ...overrides };
}

const documents: PublicDocument[] = [
  makeDocument({
    id: 'fake-budget-2025',
    title: 'Fake Budget 2025',
    documentType: 'Budget',
    fiscalYear: 2025,
    officeId: 'fake-office-a',
  }),
  makeDocument({
    id: 'fake-audit-2024',
    title: 'Fake Audit 2024',
    documentType: 'Audit report',
    fiscalYear: 2024,
    officeId: 'fake-office-b',
  }),
  makeDocument({
    id: 'fake-ordinance',
    title: 'Fake Ordinance',
    documentType: 'Ordinance',
    fiscalYear: null,
    officeId: null,
  }),
  makeDocument({
    id: 'fake-budget-2024',
    title: 'Fake Budget 2024',
    documentType: 'Budget',
    fiscalYear: 2024,
    officeId: 'fake-office-a',
  }),
];

describe('filterDocuments', () => {
  it('returns all documents when every filter is all', () => {
    expect(
      filterDocuments(documents, allDocumentFilters).map(
        document => document.id
      )
    ).toEqual([
      'fake-budget-2025',
      'fake-audit-2024',
      'fake-ordinance',
      'fake-budget-2024',
    ]);
  });

  it('filters by document type', () => {
    expect(
      filterDocuments(documents, {
        ...allDocumentFilters,
        type: 'Budget',
      }).map(document => document.id)
    ).toEqual(['fake-budget-2025', 'fake-budget-2024']);
  });

  it('filters by fiscal year and excludes unknown years', () => {
    expect(
      filterDocuments(documents, {
        ...allDocumentFilters,
        year: '2024',
      }).map(document => document.id)
    ).toEqual(['fake-audit-2024', 'fake-budget-2024']);
  });

  it('filters by office and excludes documents without an office', () => {
    expect(
      filterDocuments(documents, {
        ...allDocumentFilters,
        office: 'fake-office-a',
      }).map(document => document.id)
    ).toEqual(['fake-budget-2025', 'fake-budget-2024']);
  });

  it('combines type, year, and office filters', () => {
    expect(
      filterDocuments(documents, {
        type: 'Budget',
        year: '2024',
        office: 'fake-office-a',
      }).map(document => document.id)
    ).toEqual(['fake-budget-2024']);
  });
});
