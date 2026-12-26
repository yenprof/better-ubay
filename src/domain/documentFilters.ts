import type { PublicDocument } from './schemas';

export interface DocumentFilterValues {
  type: string;
  year: string;
  office: string;
}

export const allDocumentFilters: DocumentFilterValues = {
  type: 'all',
  year: 'all',
  office: 'all',
};

export function filterDocuments(
  documents: readonly PublicDocument[],
  filters: DocumentFilterValues
): PublicDocument[] {
  return documents.filter(document => {
    if (filters.type !== 'all' && document.documentType !== filters.type) {
      return false;
    }
    if (
      filters.year !== 'all' &&
      (document.fiscalYear === null ||
        String(document.fiscalYear) !== filters.year)
    ) {
      return false;
    }
    if (filters.office !== 'all' && document.officeId !== filters.office) {
      return false;
    }
    return true;
  });
}
