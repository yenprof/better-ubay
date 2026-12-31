import type { Service, ServiceAudience } from './schemas';

export const serviceAudienceOrder: readonly ServiceAudience[] = [
  'public',
  'staff',
  'barangay',
];

export interface ServiceAudienceGroup {
  audience: ServiceAudience;
  services: Service[];
}

export function groupServicesByAudience(
  services: Service[]
): ServiceAudienceGroup[] {
  return serviceAudienceOrder
    .map(audience => ({
      audience,
      services: services.filter(service => service.audience === audience),
    }))
    .filter(group => group.services.length > 0);
}

export function countServicesByOffice(services: Service[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const service of services) {
    counts.set(service.officeId, (counts.get(service.officeId) ?? 0) + 1);
  }
  return counts;
}

export interface ServiceOfficeGroup {
  officeId: string;
  services: Service[];
}

export function groupServicesByOffice(
  services: Service[],
  officeIds: readonly string[],
  options: { includeEmpty?: boolean } = {}
): ServiceOfficeGroup[] {
  const servicesByOffice = new Map<string, Service[]>();
  for (const service of services) {
    const officeServices = servicesByOffice.get(service.officeId) ?? [];
    officeServices.push(service);
    servicesByOffice.set(service.officeId, officeServices);
  }

  const orderedOfficeIds = Array.from(new Set(officeIds));
  const knownOfficeIds = new Set(orderedOfficeIds);
  const extraOfficeIds = Array.from(servicesByOffice.keys())
    .filter(officeId => !knownOfficeIds.has(officeId))
    .sort((first, second) => first.localeCompare(second));
  orderedOfficeIds.push(...extraOfficeIds);

  return orderedOfficeIds
    .map(officeId => ({
      officeId,
      services: servicesByOffice.get(officeId) ?? [],
    }))
    .filter(group => options.includeEmpty || group.services.length > 0);
}
