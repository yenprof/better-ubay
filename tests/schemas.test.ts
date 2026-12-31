import { describe, expect, it } from 'vitest';
import {
  emergencyContactSchema,
  noticeSchema,
  officeSchema,
  officialSchema,
  publicDocumentSchema,
  publishedRecordSchema,
  serviceSchema,
  sourceSchema,
} from '../src/domain/schemas';

const shared = {
  id: 'fake-record',
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
};

describe('published records', () => {
  it('rejects a published record without sourceIds', () => {
    expect(
      publishedRecordSchema.safeParse({
        ...shared,
        sourceIds: [],
      }).success
    ).toBe(false);
  });

  it('allows draft records with no human review fields', () => {
    expect(
      publishedRecordSchema.safeParse({
        ...shared,
        status: 'draft',
        sourceIds: [],
        lastReviewed: null,
        reviewedBy: null,
      }).success
    ).toBe(true);
  });
});

describe('civic schemas', () => {
  it('accepts fake source fixture', () => {
    expect(
      sourceSchema.safeParse({
        id: 'fake-source',
        title: 'Fake public source',
        publisher: 'Fake civic test publisher',
        url: null,
        filePath: null,
        documentDate: null,
        retrievedOn: '2026-01-01',
      }).success
    ).toBe(true);
  });

  it('accepts confirmed-free fees as an empty array', () => {
    expect(
      serviceSchema.safeParse({
        ...shared,
        title: 'Fake free service',
        category: 'fake',
        officeId: 'fake-office',
        whoCanApply: null,
        requirements: null,
        fees: [],
        steps: null,
        processingTime: null,
      }).success
    ).toBe(true);
  });

  it('accepts structured service summary, grouped requirements, per-step fees/time, and feesTotal', () => {
    expect(
      serviceSchema.safeParse({
        ...shared,
        title: 'Fake structured service',
        summary: 'Get a fake document from the fake office.',
        category: 'fake',
        officeId: 'fake-office',
        whoCanApply: 'Fake applicants',
        requirements: [
          {
            item: 'Fake ID',
            whereToGet: 'Fake agency',
            group: 'Case A',
          },
        ],
        fees: [
          {
            label: 'Fake filing fee',
            amount: 'Php 100.00',
            group: 'Case A',
          },
        ],
        feesTotal: 'Php 100.00',
        steps: [
          {
            action: 'Submit the fake form.',
            fee: 'None',
            time: '5 minutes',
          },
        ],
        processingTime: '5 minutes',
        whereToGo: 'Ground Floor, Fake Hall',
        relatedServiceIds: ['fake-other-service'],
        sourceNote: 'Exact wording from fake source PDF.',
      }).success
    ).toBe(true);
  });

  it('defaults legacy service audience to public and validates audience values', () => {
    const base = {
      ...shared,
      title: 'Fake audience service',
      category: 'fake',
      officeId: 'fake-office',
      whoCanApply: null,
      requirements: null,
      fees: null,
      steps: null,
      processingTime: null,
    };

    const legacy = serviceSchema.safeParse(base);
    expect(legacy.success).toBe(true);
    if (legacy.success) {
      expect(legacy.data.audience).toBe('public');
    }
    expect(
      serviceSchema.safeParse({ ...base, audience: 'staff' }).success
    ).toBe(true);
    expect(
      serviceSchema.safeParse({ ...base, audience: 'barangay' }).success
    ).toBe(true);
    expect(
      serviceSchema.safeParse({ ...base, audience: 'vendors' }).success
    ).toBe(false);
  });

  it('accepts extended Charter classification, requirement details, and client/agency step fields', () => {
    expect(
      serviceSchema.safeParse({
        ...shared,
        title: 'Fake Charter service',
        category: 'fake',
        officeId: 'fake-office',
        classification: 'Simple',
        transactionType: 'G2G – Government to Government',
        whoCanApply: 'Department Heads',
        requirements: [
          {
            item: 'Fake RIS',
            whereToGet: 'Fake GSO',
            description: 'Fake requirement description.',
            copies: 'One original',
            originalOrPhotocopy: 'Original',
            conditions: 'Fake condition.',
            issuingAuthority: 'Fake GSO',
          },
        ],
        fees: [],
        feesTotal: 'None',
        steps: [
          {
            clientAction: 'Fill out the fake RIS.',
            agencyAction: 'Verify the fake RIS.',
            agencyActions: [
              {
                action: 'Accept and verify the fake RIS.',
                fee: 'None',
                time: '5 minutes',
                responsible: 'Fake Staff',
              },
            ],
            fee: 'None',
            time: '10 minutes',
            responsible: 'Fake Staff',
          },
        ],
        processingTime: '10 minutes',
        verificationStatus: 'needs_office_confirmation',
        verificationNote: 'Confirm with the fake office.',
        printedCharterPages: [54, 55],
        extractionDate: '2026-12-31',
      }).success
    ).toBe(true);
  });

  it('accepts office directory and address discrepancy metadata', () => {
    const office = {
      ...shared,
      name: 'Fake Office',
      address: 'Second Floor, Fake Hall, Poblacion, Ubay, Bohol',
      sourceAddress: 'Second Floor, Fake Hall, Poblacion, Trinidad, Bohol',
      directoryListing: 'charter-directory',
      phone: null,
      email: null,
      website: null,
      parentOfficeId: null,
      barangayIds: [],
      verificationStatus: 'needs_office_confirmation',
      verificationNote: 'The source prints a different address.',
      printedCharterPages: [173],
      extractionDate: '2026-12-31',
    };

    expect(officeSchema.safeParse(office).success).toBe(true);
    expect(
      officeSchema.safeParse({
        ...office,
        directoryListing: 'not-a-listing',
      }).success
    ).toBe(false);
    expect(
      officeSchema.safeParse({ ...office, extractionDate: 'not-a-date' })
        .success
    ).toBe(false);
  });

  it('requires a second review for emergency contact records', () => {
    expect(
      emergencyContactSchema.safeParse({
        ...shared,
        name: 'Fake emergency office',
        phone: '000',
        scope: 'Test fixture only',
        available24Hours: true,
        secondaryReviewRequired: false,
      }).success
    ).toBe(false);
  });

  it('accepts official barangayId, phone, and termText when known or null', () => {
    const official = {
      ...shared,
      name: 'Fake Official',
      officeId: null,
      barangayId: 'fake-barangay',
      position: 'Punong Barangay',
      phone: '0900 000 0001',
      termStart: null,
      termEnd: null,
      termText: '2023 - 2028',
      holdover: true,
    };

    expect(officialSchema.safeParse(official).success).toBe(true);
    expect(
      officialSchema.safeParse({
        ...official,
        barangayId: null,
        phone: null,
        termText: null,
      }).success
    ).toBe(true);
    expect(
      officialSchema.safeParse({ ...official, barangayId: '' }).success
    ).toBe(false);
    expect(officialSchema.safeParse({ ...official, termText: '' }).success).toBe(
      false
    );
    expect(officialSchema.safeParse({ ...official, phone: '' }).success).toBe(
      false
    );
  });
});

describe('notice schema', () => {
  const notice = {
    ...shared,
    noticeType: 'Fake notice type',
    publisherType: 'community',
    title: 'Fake community notice',
    summary: 'Fake summary for schema testing.',
    publishedAt: '2026-01-01T00:00:00.000Z',
    expiresAt: null,
    severity: 'routine',
    officeId: null,
  };

  it('accepts official and community publisher labels', () => {
    for (const publisherType of ['official', 'community']) {
      expect(
        noticeSchema.safeParse({ ...notice, publisherType }).success
      ).toBe(true);
    }
  });

  it('requires a notice type and a supported publisher label', () => {
    expect(
      noticeSchema.safeParse({ ...notice, noticeType: '' }).success
    ).toBe(false);
    expect(
      noticeSchema.safeParse({ ...notice, publisherType: 'unverified' }).success
    ).toBe(false);
  });
});

const fakePublishedDocument = {
  ...shared,
  title: 'Fake public document',
  documentType: 'Fake report',
  publisher: 'Fake test publisher',
  fiscalYear: 2025,
  officeId: 'fake-office',
  fileFormat: 'PDF',
  fileSizeBytes: 1234,
  fileUrl: 'https://example.test/fake-document.pdf',
  filePath: null,
  documentDate: '2025-01-01',
};

describe('public document schema', () => {
  it('accepts a fake published document with complete metadata', () => {
    expect(publicDocumentSchema.safeParse(fakePublishedDocument).success).toBe(
      true
    );
  });

  it('accepts unknown nullable metadata on a published document', () => {
    expect(
      publicDocumentSchema.safeParse({
        ...fakePublishedDocument,
        fiscalYear: null,
        officeId: null,
        fileFormat: null,
        fileSizeBytes: null,
        fileUrl: null,
        filePath: 'content/documents/fake-document.pdf',
      }).success
    ).toBe(true);
  });

  it('allows draft documents without a fileUrl or filePath', () => {
    expect(
      publicDocumentSchema.safeParse({
        ...fakePublishedDocument,
        status: 'draft',
        sourceIds: [],
        lastReviewed: null,
        reviewedBy: null,
        fileUrl: null,
        filePath: null,
      }).success
    ).toBe(true);
  });

  it('rejects published documents without a fileUrl or filePath', () => {
    expect(
      publicDocumentSchema.safeParse({
        ...fakePublishedDocument,
        fileUrl: null,
        filePath: null,
      }).success
    ).toBe(false);
  });

  it('rejects invalid fake document metadata', () => {
    const invalidDocuments = [
      { ...fakePublishedDocument, fiscalYear: 999 },
      { ...fakePublishedDocument, fiscalYear: 10000 },
      { ...fakePublishedDocument, fiscalYear: 2025.5 },
      { ...fakePublishedDocument, fiscalYear: '2025' },
      { ...fakePublishedDocument, fileSizeBytes: 0 },
      { ...fakePublishedDocument, fileSizeBytes: -1 },
      { ...fakePublishedDocument, fileSizeBytes: 1.5 },
      { ...fakePublishedDocument, fileFormat: '' },
      { ...fakePublishedDocument, officeId: '' },
      { ...fakePublishedDocument, fileUrl: 'not-a-url' },
    ];

    for (const document of invalidDocuments) {
      expect(publicDocumentSchema.safeParse(document).success).toBe(false);
    }
  });
});
