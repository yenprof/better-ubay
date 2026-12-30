import { serviceSchema, type Service } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { siteConfig } from '../siteConfig';

type ServiceModuleLoader = () => Promise<unknown>;

const serviceModules = import.meta.glob('/content/services/*.json', {
  eager: false,
  import: 'default',
}) as Record<string, ServiceModuleLoader>;

async function parseService(record: unknown): Promise<Service | null> {
  const result = serviceSchema.safeParse(record);
  if (!result.success) return null;
  return isPublishedRecord(result.data) ? result.data : null;
}

export async function loadPublishedServiceById(
  id: string,
  modules: Record<string, ServiceModuleLoader> = serviceModules
): Promise<Service | null> {
  const load = modules[`/content/services/${id}.json`];
  if (!load) return null;
  try {
    return parseService(await load());
  } catch {
    return null;
  }
}

export async function loadPopularServices(
  ids: readonly string[] = siteConfig.popularServiceIds,
  modules: Record<string, ServiceModuleLoader> = serviceModules
): Promise<Service[]> {
  const services = await Promise.all(
    ids.map(id => loadPublishedServiceById(id, modules))
  );
  return services
    .filter((service): service is Service => service !== null)
    .sort((first, second) => first.title.localeCompare(second.title))
    .slice(0, 4);
}

export const popularServices: Service[] = await loadPopularServices().catch(
  () => []
);