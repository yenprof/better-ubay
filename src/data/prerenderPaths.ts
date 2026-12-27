import { localizePath, locales } from '../i18n/locale';
import {
  loadBarangays,
  loadOffices,
  loadPublishedDocuments,
  loadServices,
} from './loaders';
import { isPublishedRecord } from './publishFilter';

export const staticSitePaths = [
  '/',
  '/services',
  '/government',
  '/barangays',
  '/news',
  '/transparency',
  '/about',
  '/sources',
  '/corrections',
  '/privacy',
  '/accessibility',
  '/emergency',
  '/search',
] as const;

export async function getPrerenderPaths(root = process.cwd()) {
  const [services, offices, barangays, documents] = await Promise.all([
    loadServices(root),
    loadOffices(root),
    loadBarangays(root),
    loadPublishedDocuments(root),
  ]);

  const basePaths = [
    ...staticSitePaths,
    ...services
      .filter(isPublishedRecord)
      .map(service => `/services/${service.id}`),
    ...offices
      .filter(isPublishedRecord)
      .map(office => `/government/offices/${office.id}`),
    ...barangays
      .filter(isPublishedRecord)
      .map(barangay => `/barangays/${barangay.id}`),
    ...documents.map(document => `/transparency/${document.id}`),
  ];

  return locales.flatMap(locale =>
    basePaths.map(path => localizePath(path, locale))
  );
}
