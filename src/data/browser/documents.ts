import { publicDocumentSchema, type PublicDocument } from '../../domain/schemas';
import { isListedRecord } from '../publishFilter';
import { parseModules } from './parse';

const documentModules = import.meta.glob('/content/documents/*.json', {
  eager: true,
  import: 'default',
});

export function loadListedDocuments(): PublicDocument[] {
  return parseModules(documentModules, publicDocumentSchema)
    .filter(isListedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export function loadListedDocumentById(id: string): PublicDocument | null {
  return loadListedDocuments().find(document => document.id === id) ?? null;
}
