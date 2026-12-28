# Data model
Records: Source, Service, Office, Official, Barangay, Notice, PublicDocument,
EmergencyContact.
Shared: id, status (draft|published|archived), verification
(official|community-verified|unverified), sourceIds, lastReviewed, reviewedBy,
reviewEveryDays, supersededBy.
Source: id, title, publisher, url?, filePath?, documentDate, retrievedOn.
Service: title, category, officeId, whoCanApply, requirements, fees, steps,
processingTime. Unknown = null.
- fees: null = unknown, [] = confirmed free.
- Published needs a source, lastReviewed and reviewedBy.
- Every officeId and sourceId must exist. Barangays carry PSGC codes.
- Officials: officeId (nullable), term start (nullable), term end (nullable), holdover flag.
Notice: noticeType, publisherType (official|community), publishedAt, and
expiresAt (nullable). Publisher type identifies the issuer; shared verification
remains the separate official|community-verified|unverified status.
