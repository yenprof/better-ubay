import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getPrerenderPaths,
  staticSitePaths,
} from '../src/data/prerenderPaths';
import { localizePath, locales } from '../src/i18n/locale';

const sharedRecord = {
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
} as const;

const sharedService = {
  ...sharedRecord,
  category: 'Test fixture',
  officeId: 'fake-office',
  whoCanApply: null,
  requirements: null,
  fees: null,
  steps: null,
  processingTime: null,
};

const sharedOffice = {
  ...sharedRecord,
  address: null,
  phone: null,
  email: null,
  website: null,
  parentOfficeId: null,
  barangayIds: [],
};

const sharedBarangay = {
  ...sharedRecord,
  psgcCode: '000000001',
  municipality: 'Fake Municipality',
  population2024: 100,
  population2020: 90,
  urbanRural: 'rural',
  correspondenceCode: '000000001',
  landAreaHectares: 1,
};

const sharedDocument = {
  ...sharedRecord,
  documentType: 'Fake report',
  publisher: 'Fake Publisher',
  fiscalYear: 2025,
  officeId: null,
  fileFormat: 'PDF',
  fileSizeBytes: 1234,
  fileUrl: 'https://example.test/fake-document.pdf',
  filePath: null,
  documentDate: '2025-01-01',
};

async function writeRecords(
  root: string,
  collection: string,
  records: Record<string, unknown>[]
) {
  await mkdir(join(root, 'content', collection), { recursive: true });
  for (const record of records) {
    await writeFile(
      join(root, 'content', collection, `${String(record.id)}.json`),
      JSON.stringify(record)
    );
  }
}

function recordVersions(
  prefix: string,
  base: Record<string, unknown>
): Record<string, unknown>[] {
  return [
    {
      ...base,
      id: `fake-published-${prefix}`,
      status: 'published',
    },
    {
      ...base,
      id: `fake-draft-${prefix}`,
      status: 'draft',
    },
    {
      ...base,
      id: `fake-archived-${prefix}`,
      status: 'archived',
    },
    {
      ...base,
      id: `fake-superseded-${prefix}`,
      status: 'published',
      supersededBy: `fake-published-${prefix}`,
    },
  ];
}

describe('prerender paths', () => {
  it('includes static paths, published details, and listed draft services, offices, and documents', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-prerender-'));
    try {
      await writeRecords(
        root,
        'services',
        recordVersions('service', {
          ...sharedService,
          title: 'Fake Service',
        })
      );
      await writeRecords(
        root,
        'offices',
        recordVersions('office', {
          ...sharedOffice,
          name: 'Fake Office',
        })
      );
      await writeRecords(
        root,
        'barangays',
        recordVersions('barangay', {
          ...sharedBarangay,
          name: 'Fake Barangay',
        })
      );
      await writeRecords(
        root,
        'documents',
        recordVersions('document', {
          ...sharedDocument,
          title: 'Fake Document',
        })
      );

      const paths = await getPrerenderPaths(root);

      for (const staticPath of staticSitePaths) {
        for (const locale of locales) {
          expect(paths).toContain(localizePath(staticPath, locale));
        }
      }
      for (const detailPath of [
        '/services/fake-published-service',
        '/services/fake-draft-service',
        '/government/offices/fake-published-office',
        '/government/offices/fake-draft-office',
        '/barangays/fake-published-barangay',
        '/transparency/fake-published-document',
        '/transparency/fake-draft-document',
      ]) {
        for (const locale of locales) {
          expect(paths).toContain(localizePath(detailPath, locale));
        }
      }

      for (const excludedBase of [
        '/services/fake-archived-service',
        '/services/fake-superseded-service',
        '/government/offices/fake-archived-office',
        '/government/offices/fake-superseded-office',
        '/barangays/fake-draft-barangay',
        '/barangays/fake-archived-barangay',
        '/barangays/fake-superseded-barangay',
        '/transparency/fake-archived-document',
        '/transparency/fake-superseded-document',
      ]) {
        for (const locale of locales) {
          expect(paths).not.toContain(localizePath(excludedBase, locale));
        }
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
