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
