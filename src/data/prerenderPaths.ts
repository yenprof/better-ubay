import { localizePath, locales } from '../i18n/locale';
import {
  loadBarangays,
  loadListedDocuments,
  loadListedOffices,
  loadListedServices,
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
  '/feedback-and-complaints',
  '/privacy',
  '/accessibility',
  '/emergency',
  '/search',
] as const;

export async function getPrerenderPaths(root = process.cwd()) {
  const [services, offices, barangays, documents] = await Promise.all([
    loadListedServices(root),
    loadListedOffices(root),
    loadBarangays(root),
    loadListedDocuments(root),
  ]);

  const basePaths = [
    ...staticSitePaths,
    ...services.map(service => `/services/${service.id}`),
    ...offices.map(office => `/government/offices/${office.id}`),
    ...barangays
      .filter(isPublishedRecord)
      .map(barangay => `/barangays/${barangay.id}`),
    ...documents.map(document => `/transparency/${document.id}`),
  ];

  return locales.flatMap(locale =>
    basePaths.map(path => localizePath(path, locale))
  );
}
