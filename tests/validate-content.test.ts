import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadCivicContent } from '../src/data/loaders';

const temporaryRoots: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryRoots.splice(0).map(root =>
      rm(root, { recursive: true, force: true })
    )
  );
});

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-'));
  temporaryRoots.push(root);
  for (const directory of [
    'sources',
    'services',
    'offices',
    'officials',
    'barangays',
    'notices',
    'documents',
    'emergency',
  ]) {
    await mkdir(join(root, 'content', directory), { recursive: true });
  }
  return root;
}

async function writeFakeSource(root: string) {
  await writeFile(
    join(root, 'content/sources/fake-source.json'),
    JSON.stringify({
      id: 'fake-source',
      title: 'Fake public source',
      publisher: 'Fake test publisher',
      url: null,
      filePath: null,
      documentDate: null,
      retrievedOn: '2026-01-01',
    })
  );
}

function fakePublicDocument(overrides: Record<string, unknown> = {}) {
  return {
    id: 'fake-document',
    status: 'published',
    verification: 'community-verified',
    sourceIds: ['fake-source'],
    lastReviewed: '2026-01-01T00:00:00.000Z',
    reviewedBy: 'Fake Human Reviewer',
    reviewEveryDays: 365,
    supersededBy: null,
    title: 'Fake public document',
    documentType: 'Fake report',
    publisher: 'Fake test publisher',
    fiscalYear: 2025,
    officeId: null,
    fileFormat: 'PDF',
    fileSizeBytes: 1234,
    fileUrl: 'https://example.test/fake-document.pdf',
    filePath: null,
    documentDate: '2025-01-01',
    ...overrides,
  };
}

describe('content validation', () => {
  it('validates the repository content directory and the GSO staff service', async () => {
    const content = await loadCivicContent(process.cwd());
    expect(content.emergency.length).toBeGreaterThanOrEqual(0);
    expect(
      content.services.find(
        service => service.id === 'issuance-of-office-supplies'
      )
    ).toMatchObject({
      status: 'draft',
      verification: 'unverified',
      audience: 'staff',
      officeId: 'gso',
      sourcePdfPages: [56, 57],
    });
  });

  it('keeps all 21 offices and aligns secretary-sanggunian contacts with Vice Mayor and Sanggunian', async () => {
    const content = await loadCivicContent(process.cwd());
    const officeById = new Map(content.offices.map(office => [office.id, office]));

    expect(officeById.size).toBe(21);
    expect(officeById.has('secretary-sanggunian')).toBe(true);
    expect(officeById.has('peso')).toBe(true);
    expect(officeById.has('tourism')).toBe(true);

    const sharedOfficeFields = {
      address: '2nd Floor, Municipal Hall',
      phone: '09171063466',
      email: null,
      website: null,
      directoryListing: 'charter-directory',
      sourceIds: ['lgu-ubay-citizens-charter'],
      sourcePdfPages: [175],
      printedCharterPages: [173],
      status: 'draft',
      verification: 'unverified',
      verificationStatus: 'needs_office_confirmation',
    };
    for (const id of ['vice-mayor', 'sanggunian', 'secretary-sanggunian']) {
      expect(officeById.get(id)).toMatchObject(sharedOfficeFields);
    }
    expect(officeById.get('secretary-sanggunian')?.parentOfficeId).toBe(
      'sanggunian'
    );
    expect(officeById.get('bplo')).toMatchObject({
      address: null,
      phone: null,
      directoryListing: 'charter-service-section',
      sourcePdfPages: [36],
      printedCharterPages: [34],
      status: 'draft',
      verification: 'unverified',
      verificationStatus: 'needs_office_confirmation',
    });
    expect(officeById.get('menro')).toMatchObject({
      address: null,
      phone: null,
      directoryListing: 'charter-service-section',
      sourcePdfPages: [133],
      printedCharterPages: [131],
    });
    const officeIdsByListing = (listing: string) =>
      content.offices
        .filter(office => office.directoryListing === listing)
        .map(office => office.id)
        .sort();
    expect(officeIdsByListing('charter-directory')).toEqual([
      'accounting',
      'agriculture',
      'assessor',
      'budget',
      'civil-registrar',
      'engineering',
      'gso',
      'health',
      'hrmdo',
      'mayor',
      'mdrrmo',
      'mswdo',
      'planning',
      'sanggunian',
      'secretary-sanggunian',
      'treasurer',
      'vice-mayor',
    ]);
    expect(officeIdsByListing('charter-service-section')).toEqual([
      'bplo',
      'menro',
    ]);
    expect(officeIdsByListing('independent')).toEqual(['peso', 'tourism']);
    expect(officeById.get('tourism')).toMatchObject({
      address: '2nd Floor, Business One Stop Shop (BOSS) Building',
      sourceAddress:
        '2nd Floor of the Business One Stop Shop (BOSS) Building in Poblacion',
      sourceIds: ['ubay-tourism-facebook'],
      status: 'draft',
      verification: 'unverified',
      verificationStatus: 'needs_office_confirmation',
    });

    const officialById = new Map(
      content.officials.map(official => [official.id, official])
    );
    expect(officialById.get('ex-officio-sb-member-renildo-mendez-valleser'))
      .toMatchObject({
        termStart: null,
        termEnd: null,
        termText: '2025 - 2028',
        sourceIds: [
          'ubay-2026-sb-roster',
          'ubay-municipality-facebook-renildo-valleser-2027',
        ],
      });
    expect(officialById.get('ex-officio-sb-member-john-phillip-s-nebria'))
      .toMatchObject({
        termStart: null,
        termEnd: null,
        termText: '2023 - 2028',
        sourceIds: [
          'ubay-2026-sb-roster',
          'ubay-sk-federation-facebook-2027',
        ],
      });
    expect(officialById.get('sb-member-facundo-jr-dela-pena-gavas'))
      .toMatchObject({
        name: 'Gavas, Facundo Jr Dela Peña',
        sourceIds: [
          'dilg-bohol-lgus',
          'ubay-2026-succession-confirmation',
        ],
      });
  });

  it('accepts an empty content repository', async () => {
    const root = await makeRoot();
    await expect(loadCivicContent(root)).resolves.toMatchObject({
      sources: [],
      services: [],
      offices: [],
      officials: [],
      barangays: [],
      notices: [],
      documents: [],
      emergency: [],
    });
  });

  it('rejects a service with an unknown officeId', async () => {
    const root = await makeRoot();
    await writeFile(
      join(root, 'content/sources/fake-source.json'),
      JSON.stringify({
        id: 'fake-source',
        title: 'Fake public source',
        publisher: 'Fake test publisher',
        url: null,
        filePath: null,
        documentDate: null,
        retrievedOn: '2026-01-01',
      })
    );
    await writeFile(
      join(root, 'content/services/fake-service.json'),
      JSON.stringify({
        id: 'fake-service',
        status: 'published',
        verification: 'community-verified',
        sourceIds: ['fake-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        title: 'Fake service',
        category: 'Fake category',
        officeId: 'missing-office',
        whoCanApply: null,
        requirements: null,
        fees: null,
        steps: null,
        processingTime: null,
      })
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Unknown officeId'
    );
  });

  it('rejects a published record with an unknown sourceId', async () => {
    const root = await makeRoot();
    await writeFile(
      join(root, 'content/services/fake-service.json'),
      JSON.stringify({
        id: 'fake-service',
        status: 'published',
        verification: 'community-verified',
        sourceIds: ['missing-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        title: 'Fake service',
        category: 'Fake category',
        officeId: 'fake-office',
        whoCanApply: null,
        requirements: null,
        fees: null,
        steps: null,
        processingTime: null,
      })
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Unknown sourceId'
    );
  });

  it('rejects a published document without a fileUrl or filePath', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/documents/fake-document.json'),
      JSON.stringify(
        fakePublicDocument({ fileUrl: null, filePath: null })
      )
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Published documents require a fileUrl or filePath'
    );
  });

  it('rejects a document with an unknown officeId', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/documents/fake-document.json'),
      JSON.stringify(
        fakePublicDocument({ officeId: 'missing-office' })
      )
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Unknown officeId'
    );
  });

  it('rejects a published document linked to an unpublished office', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/offices/fake-draft-office.json'),
      JSON.stringify({
        id: 'fake-draft-office',
        status: 'draft',
        verification: 'unverified',
        sourceIds: [],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Draft Fake Office',
        address: null,
        phone: null,
        email: null,
        website: null,
        parentOfficeId: null,
        barangayIds: [],
      })
    );
    await writeFile(
      join(root, 'content/documents/fake-document.json'),
      JSON.stringify(
        fakePublicDocument({ officeId: 'fake-draft-office' })
      )
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Unpublished officeId'
    );
  });

  it('accepts a published document linked to a published office', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/offices/fake-published-office.json'),
      JSON.stringify({
        id: 'fake-published-office',
        status: 'published',
        verification: 'community-verified',
        sourceIds: ['fake-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Published Fake Office',
        address: null,
        phone: null,
        email: null,
        website: null,
        parentOfficeId: null,
        barangayIds: [],
      })
    );
    await writeFile(
      join(root, 'content/documents/fake-document.json'),
      JSON.stringify(
        fakePublicDocument({
          officeId: 'fake-published-office',
          fileUrl: null,
          filePath: 'content/documents/fake-document.pdf',
        })
      )
    );

    await expect(loadCivicContent(root)).resolves.toMatchObject({
      documents: [
        {
          id: 'fake-document',
          officeId: 'fake-published-office',
          filePath: 'content/documents/fake-document.pdf',
        },
      ],
    });
  });

  it('accepts a draft official with null officeId and null termStart', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/officials/fake-draft-official.json'),
      JSON.stringify({
        id: 'fake-draft-official',
        status: 'draft',
        verification: 'unverified',
        sourceIds: ['fake-source'],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake, Draft Official',
        officeId: null,
        barangayId: null,
        position: 'Fake Position',
        phone: null,
        termStart: null,
        termEnd: null,
        termText: null,
        holdover: false,
      })
    );

    await expect(loadCivicContent(root)).resolves.toMatchObject({
      officials: [
        {
          id: 'fake-draft-official',
          officeId: null,
          barangayId: null,
          termStart: null,
          termText: null,
        },
      ],
    });
  });

  it('rejects an official with an unknown non-null officeId', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/officials/fake-bad-office-official.json'),
      JSON.stringify({
        id: 'fake-bad-office-official',
        status: 'draft',
        verification: 'unverified',
        sourceIds: ['fake-source'],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake, Bad Office Official',
        officeId: 'missing-office',
        barangayId: null,
        position: 'Fake Position',
        phone: null,
        termStart: null,
        termEnd: null,
        termText: null,
        holdover: false,
      })
    );

    await expect(loadCivicContent(root)).rejects.toThrow('Unknown officeId');
  });

  it('accepts a published official linked to a published barangay', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/barangays/fake-published-barangay.json'),
      JSON.stringify({
        id: 'fake-published-barangay',
        status: 'published',
        verification: 'official',
        sourceIds: ['fake-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Published Fake Barangay',
        psgcCode: '000000001',
        municipality: 'Fake Municipality',
        population2024: 100,
        population2020: 90,
        urbanRural: 'rural',
        correspondenceCode: '000000001',
        landAreaHectares: 10.5,
      }),
    );

    await writeFile(
      join(root, 'content/officials/fake-captain.json'),
      JSON.stringify({
        id: 'fake-captain',
        status: 'published',
        verification: 'official',
        sourceIds: ['fake-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake Captain',
        officeId: null,
        barangayId: 'fake-published-barangay',
        position: 'Punong Barangay',
        phone: '0900 000 0001',
        termStart: null,
        termEnd: null,
        termText: '2023 - 2028',
        holdover: true,
      })
    );

    await expect(loadCivicContent(root)).resolves.toMatchObject({
      officials: [
        {
          id: 'fake-captain',
          barangayId: 'fake-published-barangay',
          termText: '2023 - 2028',
          phone: '0900 000 0001',
        },
      ],
    });
  });

  it('rejects an official with an unknown barangayId', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/officials/fake-bad-barangay-official.json'),
      JSON.stringify({
        id: 'fake-bad-barangay-official',
        status: 'draft',
        verification: 'unverified',
        sourceIds: ['fake-source'],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake, Bad Barangay Official',
        officeId: null,
        barangayId: 'missing-barangay',
        position: 'Punong Barangay',
        phone: null,
        termStart: null,
        termEnd: null,
        termText: '2023 - 2028',
        holdover: true,
      })
    );

    await expect(loadCivicContent(root)).rejects.toThrow('Unknown barangayId');
  });

  it('rejects a published official linked to an unpublished barangay', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/barangays/fake-draft-barangay.json'),
      JSON.stringify({
        id: 'fake-draft-barangay',
        status: 'draft',
        verification: 'unverified',
        sourceIds: [],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Draft Fake Barangay',
        psgcCode: '000000002',
        municipality: 'Fake Municipality',
        population2024: 50,
        population2020: 45,
        urbanRural: 'rural',
        correspondenceCode: '000000002',
        landAreaHectares: 5.25,
      }),
    );

    await writeFile(
      join(root, 'content/officials/fake-captain.json'),
      JSON.stringify({
        id: 'fake-captain',
        status: 'published',
        verification: 'official',
        sourceIds: ['fake-source'],
        lastReviewed: '2026-01-01T00:00:00.000Z',
        reviewedBy: 'Fake Human Reviewer',
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake Captain',
        officeId: null,
        barangayId: 'fake-draft-barangay',
        position: 'Punong Barangay',
        phone: null,
        termStart: null,
        termEnd: null,
        termText: '2023 - 2028',
        holdover: true,
      })
    );

    await expect(loadCivicContent(root)).rejects.toThrow(
      'Unpublished barangayId'
    );
  });

  it('accepts optional sourcePdfPages on records and rejects non-positive pages', async () => {
    const root = await makeRoot();
    await writeFakeSource(root);
    await writeFile(
      join(root, 'content/offices/fake-office-pages.json'),
      JSON.stringify({
        id: 'fake-office-pages',
        status: 'draft',
        verification: 'unverified',
        sourceIds: ['fake-source'],
        sourcePdfPages: [1, 2],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake Office With Pages',
        address: null,
        phone: null,
        email: null,
        website: null,
        parentOfficeId: null,
        barangayIds: [],
      })
    );
    await expect(loadCivicContent(root)).resolves.toMatchObject({
      offices: [
        {
          id: 'fake-office-pages',
          sourcePdfPages: [1, 2],
        },
      ],
    });

    await writeFile(
      join(root, 'content/offices/fake-office-pages.json'),
      JSON.stringify({
        id: 'fake-office-pages',
        status: 'draft',
        verification: 'unverified',
        sourceIds: ['fake-source'],
        sourcePdfPages: [0],
        lastReviewed: null,
        reviewedBy: null,
        reviewEveryDays: 180,
        supersededBy: null,
        name: 'Fake Office Bad Page',
        address: null,
        phone: null,
        email: null,
        website: null,
        parentOfficeId: null,
        barangayIds: [],
      })
    );
    await expect(loadCivicContent(root)).rejects.toThrow();
  });

  it('accepts optional effectiveDate on sources and rejects invalid dates', async () => {
    const root = await makeRoot();
    await writeFile(
      join(root, 'content/sources/fake-source.json'),
      JSON.stringify({
        id: 'fake-source',
        title: 'Fake public source',
        publisher: 'Fake test publisher',
        url: null,
        filePath: null,
        documentDate: '2025-01-01',
        effectiveDate: '2025-02-01',
        retrievedOn: '2026-01-01',
      })
    );
    await expect(loadCivicContent(root)).resolves.toMatchObject({
      sources: [
        {
          id: 'fake-source',
          effectiveDate: '2025-02-01',
        },
      ],
    });

    await writeFile(
      join(root, 'content/sources/fake-source.json'),
      JSON.stringify({
        id: 'fake-source',
        title: 'Fake public source',
        publisher: 'Fake test publisher',
        url: null,
        filePath: null,
        documentDate: '2025-01-01',
        effectiveDate: 'not-a-date',
        retrievedOn: '2026-01-01',
      })
    );
    await expect(loadCivicContent(root)).rejects.toThrow();
  });
});
