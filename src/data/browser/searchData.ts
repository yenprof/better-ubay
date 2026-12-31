import type { Barangay, Office, Service } from '../../domain/schemas';
import { loadPublishedBarangays } from './barangays';
import { loadListedOffices } from './offices';
import { loadListedServices } from './services';

export interface SearchSourceData {
  services: Service[];
  offices: Office[];
  barangays: Barangay[];
}

let cachedData: SearchSourceData | null = null;

export function loadSearchSourceData(): SearchSourceData {
  if (!cachedData) {
    cachedData = {
      services: loadListedServices(),
      offices: loadListedOffices(),
      barangays: loadPublishedBarangays(),
    };
  }
  return cachedData;
}
