import { loadBarangays, loadOffices, loadServices } from './loaders';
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
  const [services, offices, barangays] = await Promise.all([
    loadServices(root),
    loadOffices(root),
    loadBarangays(root),
  ]);

  return [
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
  ];
}
