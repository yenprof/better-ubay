import { publicDocumentSchema, type PublicDocument } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { parseModules } from './parse';

const documentModules = import.meta.glob('/content/documents/*.json', {
  eager: true,
  import: 'default',
});

export function loadPublishedDocuments(): PublicDocument[] {
  return parseModules(documentModules, publicDocumentSchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export function loadPublishedDocumentById(id: string): PublicDocument | null {
  return (
    loadPublishedDocuments().find(document => document.id === id) ?? null
  );
}
