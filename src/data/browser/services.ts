import listedServicesData from 'virtual:listed-services';
import { serviceSchema, type Service } from '../../domain/schemas';
import { isListedRecord, isPublishedRecord } from '../publishFilter';

function parseListedServices(): Service[] {
  return listedServicesData
    .map((record, index) => {
      const result = serviceSchema.safeParse(record);
      if (!result.success) {
        throw new Error(
          `Invalid content in virtual:listed-services record ${index + 1}: ${result.error.message}`
        );
      }
      return result.data;
    })
    .filter(isListedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export function loadListedServices(): Service[] {
  return parseListedServices();
}

export function loadPublishedServices(): Service[] {
  return loadListedServices().filter(isPublishedRecord);
}

export function loadListedServiceById(id: string): Service | null {
  return loadListedServices().find(service => service.id === id) ?? null;
}
