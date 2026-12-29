import { officeSchema, type Office } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { parseModules } from './parse';

const officeModules = import.meta.glob('/content/offices/*.json', {
  eager: true,
  import: 'default',
});

export function loadOffices(): Office[] {
  return parseModules(officeModules, officeSchema);
}

export function loadPublishedOffices(): Office[] {
  return parseModules(officeModules, officeSchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export function loadPublishedOfficeById(id: string): Office | null {
  return loadPublishedOffices().find(office => office.id === id) ?? null;
}
