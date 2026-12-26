import {
  barangaySchema,
  emergencyContactSchema,
  officeSchema,
  officialSchema,
  publicDocumentSchema,
  serviceSchema,
  sourceSchema,
  type Barangay,
  type Office,
  type Official,
  type PublicDocument,
  type Service,
  type Source,
} from '../domain/schemas';
import {
  selectEmergencyContactEntries,
  type EmergencyContactEntry,
} from './emergencyContacts';
import { isPublishedRecord } from './publishFilter';
import type { z } from 'zod';

const serviceModules = import.meta.glob('/content/services/*.json', {
  eager: true,
  import: 'default',
});

const officeModules = import.meta.glob('/content/offices/*.json', {
  eager: true,
  import: 'default',
});

const officialModules = import.meta.glob('/content/officials/*.json', {
  eager: true,
  import: 'default',
});

const barangayModules = import.meta.glob('/content/barangays/*.json', {
  eager: true,
  import: 'default',
});

const sourceModules = import.meta.glob('/content/sources/*.json', {
  eager: true,
  import: 'default',
});

const emergencyModules = import.meta.glob('/content/emergency/*.json', {
  eager: true,
  import: 'default',
});

const documentModules = import.meta.glob('/content/documents/*.json', {
  eager: true,
  import: 'default',
});

function parseModules<T>(
  modules: Record<string, unknown>,
  schema: z.ZodType<T>
) {
  return Object.values(modules).map(record => {
    const result = schema.safeParse(record);
    if (!result.success) {
      throw new Error('Invalid published browser content record');
    }
    return result.data;
  });
}

export function loadPublishedServices(): Service[] {
  return parseModules(serviceModules, serviceSchema).filter(isPublishedRecord);
}

export function loadPublishedServiceById(id: string): Service | null {
  return loadPublishedServices().find(service => service.id === id) ?? null;
}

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

export function loadPublishedOfficials(): Official[] {
  return parseModules(officialModules, officialSchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export function loadPublishedBarangays(): Barangay[] {
  return parseModules(barangayModules, barangaySchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export function loadPublishedBarangayById(id: string): Barangay | null {
  return (
    loadPublishedBarangays().find(barangay => barangay.id === id) ?? null
  );
}

export function loadSources(): Source[] {
  return parseModules(sourceModules, sourceSchema);
}

export function loadPublishedDocuments(): PublicDocument[] {
  return parseModules(documentModules, publicDocumentSchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export function loadPublishedDocumentById(id: string): PublicDocument | null {
  return (
    loadPublishedDocuments().find(document => document.id === id) ?? null
  );
}

export function loadEmergencyContactEntries(): EmergencyContactEntry[] {
  return selectEmergencyContactEntries(
    parseModules(emergencyModules, emergencyContactSchema)
  );
}
