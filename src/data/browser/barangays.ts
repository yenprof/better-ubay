import { barangaySchema, type Barangay } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { parseModules } from './parse';

const barangayModules = import.meta.glob('/content/barangays/*.json', {
  eager: true,
  import: 'default',
});

export function loadPublishedBarangays(): Barangay[] {
  return parseModules(barangayModules, barangaySchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export function loadPublishedBarangayById(id: string): Barangay | null {
  return (
    loadPublishedBarangays().find(barangay => barangay.id === id) ?? null
  );
}
