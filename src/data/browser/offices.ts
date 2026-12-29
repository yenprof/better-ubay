import listedOfficesData from 'virtual:listed-offices';
import { officeSchema, type Office } from '../../domain/schemas';
import { isListedRecord } from '../publishFilter';

function parseListedOffices(): Office[] {
  return listedOfficesData
    .map((record, index) => {
      const result = officeSchema.safeParse(record);
      if (!result.success) {
        throw new Error(
          `Invalid content in virtual:listed-offices record ${index + 1}: ${result.error.message}`
        );
      }
      return result.data;
    })
    .filter(isListedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export function loadListedOffices(): Office[] {
  return parseListedOffices();
}

export function loadListedOfficeById(id: string): Office | null {
  return loadListedOffices().find(office => office.id === id) ?? null;
}
