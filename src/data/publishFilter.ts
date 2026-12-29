export interface PublishFilterRecord {
  status: 'draft' | 'published' | 'archived';
  supersededBy?: string | null;
}

export function isPublishedRecord(record: PublishFilterRecord): boolean {
  return (
    record.status === 'published' &&
    (record.supersededBy === null || record.supersededBy === undefined)
  );
}

export function isListedRecord(record: PublishFilterRecord): boolean {
  return (
    record.status !== 'archived' &&
    (record.supersededBy === null || record.supersededBy === undefined)
  );
}
