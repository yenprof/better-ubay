import { z } from 'zod';

export const statusSchema = z.enum(['draft', 'published', 'archived']);
export const verificationSchema = z.enum([
  'official',
  'community-verified',
  'unverified',
]);

export const confirmationStatusSchema = z.enum([
  'needs_office_confirmation',
  'office_confirmed',
  'outdated',
  'archived',
]);

export const serviceAudienceSchema = z.enum(['public', 'staff', 'barangay']);

export const sharedRecordSchema = z.object({
  id: z.string().min(1),
  status: statusSchema,
  verification: verificationSchema,
  verificationStatus: confirmationStatusSchema.nullable().optional(),
  verificationNote: z.string().min(1).nullable().optional(),
  sourceIds: z.array(z.string().min(1)),
  sourcePdfPages: z.array(z.number().int().positive()).nullable().optional(),
  printedCharterPages: z
    .array(z.number().int().positive())
    .nullable()
    .optional(),
  extractionDate: z.string().date().nullable().optional(),
  lastReviewed: z.string().datetime().nullable(),
  reviewedBy: z.string().min(1).nullable(),
  reviewEveryDays: z.number().int().positive(),
  supersededBy: z.string().min(1).nullable(),
});

export const publishedRecordSchema = sharedRecordSchema.superRefine(
  (record, context) => {
    if (record.status !== 'published') return;
    if (record.sourceIds.length === 0) {
      context.addIssue({
        code: 'custom',
        message: 'Published records require at least one sourceId',
        path: ['sourceIds'],
      });
    }
    if (!record.lastReviewed) {
      context.addIssue({
        code: 'custom',
        message: 'Published records require lastReviewed',
        path: ['lastReviewed'],
      });
    }
    if (!record.reviewedBy) {
      context.addIssue({
        code: 'custom',
        message: 'Published records require reviewedBy',
        path: ['reviewedBy'],
      });
    }
  }
);

export const sourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.url().nullable(),
  filePath: z.string().min(1).nullable(),
  documentDate: z.string().date().nullable(),
  effectiveDate: z.string().date().nullable().optional(),
  retrievedOn: z.string().date(),
});

export const requirementItemSchema = z.object({
  item: z.string().min(1),
  whereToGet: z.string().min(1).nullable().optional(),
  group: z.string().min(1).nullable().optional(),
  description: z.string().min(1).nullable().optional(),
  copies: z.string().min(1).nullable().optional(),
  originalOrPhotocopy: z.string().min(1).nullable().optional(),
  conditions: z.string().min(1).nullable().optional(),
  issuingAuthority: z.string().min(1).nullable().optional(),
});

export const agencyActionSchema = z.object({
  action: z.string().min(1),
  fee: z.string().min(1).nullable().optional(),
  time: z.string().min(1).nullable().optional(),
  responsible: z.string().min(1).nullable().optional(),
});

export const serviceStepSchema = z.object({
  action: z.string().min(1).optional(),
  clientAction: z.string().min(1).nullable().optional(),
  agencyAction: z.string().min(1).nullable().optional(),
  agencyActions: z.array(agencyActionSchema).optional(),
  fee: z.string().min(1).nullable().optional(),
  time: z.string().min(1).nullable().optional(),
  responsible: z.string().min(1).nullable().optional(),
});

export const serviceFeeSchema = z.object({
  label: z.string().min(1),
  amount: z.string().min(1).nullable().optional(),
  group: z.string().min(1).nullable().optional(),
});

export const serviceSchema = publishedRecordSchema.extend({
  title: z.string().min(1),
  titleCeb: z.string().min(1).nullable().optional(),
  summary: z.string().min(1).nullable().optional(),
  summaryCeb: z.string().min(1).nullable().optional(),
  category: z.string().min(1),
  officeId: z.string().min(1),
  audience: serviceAudienceSchema.default('public'),
  classification: z.string().min(1).nullable().optional(),
  transactionType: z.string().min(1).nullable().optional(),
  whoCanApply: z.string().nullable(),
  requirements: z
    .array(z.union([z.string(), requirementItemSchema]))
    .nullable(),
  fees: z.array(z.union([z.string(), serviceFeeSchema])).nullable(),
  feesTotal: z.string().min(1).nullable().optional(),
  steps: z.array(z.union([z.string(), serviceStepSchema])).nullable(),
  processingTime: z.string().nullable(),
  whereToGo: z.string().min(1).nullable().optional(),
  relatedServiceIds: z.array(z.string().min(1)).optional(),
  sourceNote: z.string().min(1).nullable().optional(),
});

export const officeDirectoryListingSchema = z.enum([
  'charter-directory',
  'charter-service-section',
  'independent',
]);

export const officeSchema = publishedRecordSchema.extend({
  name: z.string().min(1),
  address: z.string().min(1).nullable(),
  sourceAddress: z.string().min(1).nullable().optional(),
  directoryListing: officeDirectoryListingSchema.nullable().optional(),
  phone: z.string().min(1).nullable(),
  email: z.string().email().nullable(),
  website: z.url().nullable(),
  hours: z.string().min(1).nullable().optional(),
  parentOfficeId: z.string().min(1).nullable(),
  barangayIds: z.array(z.string().min(1)),
});

export const officialSchema = publishedRecordSchema.extend({
  name: z.string().min(1),
  officeId: z.string().min(1).nullable(),
  barangayId: z.string().min(1).nullable(),
  position: z.string().min(1),
  phone: z.string().min(1).nullable(),
  termStart: z.string().date().nullable(),
  termEnd: z.string().date().nullable(),
  termText: z.string().min(1).nullable(),
  holdover: z.boolean(),
});

export const barangaySchema = publishedRecordSchema.extend({
  name: z.string().min(1),
  psgcCode: z.string().regex(/^\d+$/),
  municipality: z.string().min(1),
  population2024: z.number().int().nonnegative(),
  population2020: z.number().int().nonnegative(),
  urbanRural: z.enum(['urban', 'rural']),
  correspondenceCode: z.string().regex(/^\d{9}$/),
  landAreaHectares: z.number().positive(),
});

export const noticeSchema = publishedRecordSchema.extend({
  noticeType: z.string().min(1),
  publisherType: z.enum(['official', 'community']),
  title: z.string().min(1),
  summary: z.string().min(1),
  publishedAt: z.string().datetime(),
  expiresAt: z.string().datetime().nullable(),
  severity: z.enum(['routine', 'important', 'urgent']),
  officeId: z.string().min(1).nullable(),
});

export const publicDocumentSchema = publishedRecordSchema
  .extend({
    title: z.string().min(1),
    documentType: z.string().min(1),
    publisher: z.string().min(1),
    fiscalYear: z.number().int().min(1000).max(9999).nullable(),
    officeId: z.string().min(1).nullable(),
    fileFormat: z.string().min(1).nullable(),
    fileSizeBytes: z.number().int().positive().nullable(),
    fileUrl: z.url().nullable(),
    filePath: z.string().min(1).nullable(),
    documentDate: z.string().date().nullable(),
  })
  .superRefine((document, context) => {
    if (document.status !== 'published') return;
    if (document.fileUrl === null && document.filePath === null) {
      context.addIssue({
        code: 'custom',
        message: 'Published documents require a fileUrl or filePath',
        path: ['fileUrl'],
      });
    }
  });

export const emergencyContactSchema = publishedRecordSchema.extend({
  name: z.string().min(1),
  phone: z.string().min(1),
  phones: z.array(z.string().min(1)).optional(),
  scope: z.string().min(1),
  available24Hours: z.boolean().nullable(),
  secondaryReviewRequired: z.literal(true),
});

export type Source = z.infer<typeof sourceSchema>;
export type RequirementItem = z.infer<typeof requirementItemSchema>;
export type AgencyAction = z.infer<typeof agencyActionSchema>;
export type ServiceStep = z.infer<typeof serviceStepSchema>;
export type ServiceFee = z.infer<typeof serviceFeeSchema>;
export type ConfirmationStatus = z.infer<typeof confirmationStatusSchema>;
export type ServiceAudience = z.infer<typeof serviceAudienceSchema>;
export type OfficeDirectoryListing = z.infer<
  typeof officeDirectoryListingSchema
>;
export type Service = z.infer<typeof serviceSchema>;
export type Office = z.infer<typeof officeSchema>;
export type Official = z.infer<typeof officialSchema>;
export type Barangay = z.infer<typeof barangaySchema>;
export type Notice = z.infer<typeof noticeSchema>;
export type PublicDocument = z.infer<typeof publicDocumentSchema>;
export type EmergencyContact = z.infer<typeof emergencyContactSchema>;
