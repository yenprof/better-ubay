import { serviceSchema, type Service } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { parseModules } from './parse';

const serviceModules = import.meta.glob('/content/services/*.json', {
  eager: true,
  import: 'default',
});

export function loadPublishedServices(): Service[] {
  return parseModules(serviceModules, serviceSchema).filter(isPublishedRecord);
}

export function loadPublishedServiceById(id: string): Service | null {
  return loadPublishedServices().find(service => service.id === id) ?? null;
}
