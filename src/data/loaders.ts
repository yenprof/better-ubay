import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { z } from 'zod';
import {
  barangaySchema,
  emergencyContactSchema,
  noticeSchema,
  officialSchema,
  officeSchema,
  publicDocumentSchema,
  serviceSchema,
  sourceSchema,
  type Source,
} from '../domain/schemas';
import { isVerifiedPublishedEmergencyContact } from './emergencyContacts';
import { isListedRecord, isPublishedRecord } from './publishFilter';

type JsonObject = Record<string, unknown>;

async function readJsonRecords(directory: string): Promise<JsonObject[]> {
  let names: string[];
  try {
    names = await readdir(directory);
  } catch {
    return [];
  }

  const records: JsonObject[] = [];
  for (const name of names.filter(name => name.endsWith('.json'))) {
    const text = await readFile(join(directory, name), 'utf8');
    const parsed: unknown = JSON.parse(text);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      records.push(parsed as JsonObject);
    }
  }
  return records;
}

async function loadCollection<T>(
  directory: string,
  schema: z.ZodType<T>
): Promise<T[]> {
  const records = await readJsonRecords(directory);
  return records.map((record, index) => {
    const result = schema.safeParse(record);
    if (!result.success) {
      throw new Error(
        `Invalid content in ${directory} record ${index + 1}: ${result.error.message}`
      );
    }
    return result.data;
  });
}

export async function loadSources(root = process.cwd()) {
  return loadCollection(join(root, 'content/sources'), sourceSchema);
}

export async function loadServices(root = process.cwd()) {
  return loadCollection(join(root, 'content/services'), serviceSchema);
}

export async function loadOffices(root = process.cwd()) {
  return loadCollection(join(root, 'content/offices'), officeSchema);
}

export async function loadOfficials(root = process.cwd()) {
  return loadCollection(join(root, 'content/officials'), officialSchema);
}

export async function loadBarangays(root = process.cwd()) {
  return loadCollection(join(root, 'content/barangays'), barangaySchema);
}

export async function loadNotices(root = process.cwd()) {
  return loadCollection(join(root, 'content/notices'), noticeSchema);
}

export async function loadPublicDocuments(root = process.cwd()) {
  return loadCollection(join(root, 'content/documents'), publicDocumentSchema);
}

export async function loadEmergencyContacts(root = process.cwd()) {
  return loadCollection(
    join(root, 'content/emergency'),
    emergencyContactSchema
  );
}

export interface CivicContent {
  sources: Source[];
  services: Awaited<ReturnType<typeof loadServices>>;
  offices: Awaited<ReturnType<typeof loadOffices>>;
  officials: Awaited<ReturnType<typeof loadOfficials>>;
  barangays: Awaited<ReturnType<typeof loadBarangays>>;
  notices: Awaited<ReturnType<typeof loadNotices>>;
  documents: Awaited<ReturnType<typeof loadPublicDocuments>>;
  emergency: Awaited<ReturnType<typeof loadEmergencyContacts>>;
}

export async function loadCivicContent(root = process.cwd()) {
  const sources = await loadSources(root);
  const services = await loadServices(root);
  const offices = await loadOffices(root);
  const officials = await loadOfficials(root);
  const barangays = await loadBarangays(root);
  const notices = await loadNotices(root);
  const documents = await loadPublicDocuments(root);
  const emergency = await loadEmergencyContacts(root);

  const sourceIds = new Set(sources.map(source => source.id));
  const officeIds = new Set(offices.map(office => office.id));
  const barangayIds = new Set(barangays.map(barangay => barangay.id));
  const publishedBarangayIds = new Set(
    barangays.filter(isPublishedRecord).map(barangay => barangay.id)
  );

  for (const record of [
    ...services,
    ...offices,
    ...officials,
    ...barangays,
    ...notices,
    ...documents,
    ...emergency,
  ]) {
    for (const sourceId of record.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        throw new Error(
          `Unknown sourceId "${sourceId}" in record "${record.id}"`
        );
      }
    }
  }

  for (const service of services) {
    if (!officeIds.has(service.officeId)) {
      throw new Error(
        `Unknown officeId "${service.officeId}" in service "${service.id}"`
      );
    }
  }

  for (const official of officials) {
    if (official.officeId === null) continue;
    if (!officeIds.has(official.officeId)) {
      throw new Error(
        `Unknown officeId "${official.officeId}" in official "${official.id}"`
      );
    }
  }

  for (const official of officials) {
    if (official.barangayId === null) continue;
    if (!barangayIds.has(official.barangayId)) {
      throw new Error(
        `Unknown barangayId "${official.barangayId}" in official "${official.id}"`
      );
    }
    if (
      isPublishedRecord(official) &&
      !publishedBarangayIds.has(official.barangayId)
    ) {
      throw new Error(
        `Unpublished barangayId "${official.barangayId}" in published official "${official.id}"`
      );
    }
  }

  const publishedOfficeIds = new Set(
    offices.filter(isPublishedRecord).map(office => office.id)
  );

  for (const document of documents) {
    if (document.officeId === null) continue;
    if (!officeIds.has(document.officeId)) {
      throw new Error(
        `Unknown officeId "${document.officeId}" in document "${document.id}"`
      );
    }
    if (
      isPublishedRecord(document) &&
      !publishedOfficeIds.has(document.officeId)
    ) {
      throw new Error(
        `Unpublished officeId "${document.officeId}" in published document "${document.id}"`
      );
    }
  }

  return {
    sources,
    services,
    offices,
    officials,
    barangays,
    notices,
    documents,
    emergency,
  } satisfies CivicContent;
}

export async function loadPublishedServices(root = process.cwd()) {
  const services = await loadServices(root);
  return services.filter(isPublishedRecord);
}

export async function loadPublishedServiceById(
  id: string,
  root = process.cwd()
) {
  const services = await loadPublishedServices(root);
  return services.find(service => service.id === id) ?? null;
}

export async function loadListedServices(root = process.cwd()) {
  const services = await loadServices(root);
  return services
    .filter(isListedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export async function loadListedServiceById(
  id: string,
  root = process.cwd()
) {
  const services = await loadListedServices(root);
  return services.find(service => service.id === id) ?? null;
}

export async function loadPublishedDocuments(root = process.cwd()) {
  const documents = await loadPublicDocuments(root);
  return documents
    .filter(isPublishedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export async function loadPublishedDocumentById(
  id: string,
  root = process.cwd()
) {
  const documents = await loadPublishedDocuments(root);
  return documents.find(document => document.id === id) ?? null;
}

export async function loadListedDocuments(root = process.cwd()) {
  const documents = await loadPublicDocuments(root);
  return documents
    .filter(isListedRecord)
    .sort((first, second) => first.title.localeCompare(second.title));
}

export async function loadListedDocumentById(
  id: string,
  root = process.cwd()
) {
  const documents = await loadListedDocuments(root);
  return documents.find(document => document.id === id) ?? null;
}

export async function loadPublishedEmergencyContacts(root = process.cwd()) {
  const contacts = await loadEmergencyContacts(root);
  return contacts.filter(isVerifiedPublishedEmergencyContact);
}

export async function loadPublishedOffices(root = process.cwd()) {
  const offices = await loadOffices(root);
  return offices
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export async function loadPublishedOfficeById(
  id: string,
  root = process.cwd()
) {
  const offices = await loadPublishedOffices(root);
  return offices.find(office => office.id === id) ?? null;
}

export async function loadListedOffices(root = process.cwd()) {
  const offices = await loadOffices(root);
  return offices
    .filter(isListedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export async function loadListedOfficeById(
  id: string,
  root = process.cwd()
) {
  const offices = await loadListedOffices(root);
  return offices.find(office => office.id === id) ?? null;
}

export async function loadPublishedOfficials(root = process.cwd()) {
  const officials = await loadOfficials(root);
  return officials
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export async function loadPublishedBarangays(root = process.cwd()) {
  const barangays = await loadBarangays(root);
  return barangays
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}

export async function loadPublishedBarangayById(
  id: string,
  root = process.cwd()
) {
  const barangays = await loadPublishedBarangays(root);
  return barangays.find(barangay => barangay.id === id) ?? null;
}
