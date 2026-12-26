import { ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router';
import {
  loadPublishedDocumentById,
  loadPublishedOfficeById,
  loadSources,
} from '../../data/browserLoaders';
import type { Source } from '../../domain/schemas';

export function meta() {
  return [
    { title: 'Document Details | Better Ubay' },
    {
      name: 'description',
      content:
        'Review verified public document details, file access, sources, and review dates for Ubay, Bohol.',
    },
  ];
}

function formatFileSize(bytes: number | null) {
  if (bytes === null) return null;
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export default function DocumentDetailRoute() {
  const { slug } = useParams();
  const document = loadPublishedDocumentById(slug ?? '');

  if (!document) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">Document not found</p>
        <h1>Verified document unavailable</h1>
        <p>
          This document has not been published or does not exist in Better
          Ubay&apos;s verified content.
        </p>
        <Link
          className="button button-primary not-found-link"
          to="/transparency"
        >
          Return to transparency
        </Link>
      </section>
    );
  }

  const office = document.officeId
    ? loadPublishedOfficeById(document.officeId)
    : null;
  const sources: Source[] = loadSources().filter(source =>
    document.sourceIds.includes(source.id)
  );
  const reviewDate = document.lastReviewed
    ? new Date(document.lastReviewed).toLocaleDateString('en-PH')
    : null;
  const fileSize = formatFileSize(document.fileSizeBytes);

  return (
    <article className="directory-page service-detail">
      <div className="directory-heading">
        <p className="section-kicker">{document.documentType}</p>
        <h1>{document.title}</h1>
        <p>
          Verification status:{' '}
          <strong>{document.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>Document details</h2>
            <dl className="document-details">
              <dt>Document type</dt>
              <dd>{document.documentType}</dd>
              <dt>Publisher</dt>
              <dd>{document.publisher}</dd>
              <dt>Fiscal year</dt>
              <dd>{document.fiscalYear ?? 'Not yet verified'}</dd>
              <dt>Document date</dt>
              <dd>
                {document.documentDate ? (
                  <time dateTime={document.documentDate}>
                    {document.documentDate}
                  </time>
                ) : (
                  'Not yet verified'
                )}
              </dd>
              <dt>Office</dt>
              <dd>
                {document.officeId === null ? (
                  'Not yet verified'
                ) : office ? (
                  <Link to={`/government/offices/${office.id}`}>
                    {office.name}
                  </Link>
                ) : (
                  'Not yet verified'
                )}
              </dd>
              <dt>File format</dt>
              <dd>{document.fileFormat ?? 'Not yet verified'}</dd>
              <dt>File size</dt>
              <dd>{fileSize ?? 'Not yet verified'}</dd>
              <dt>Document file</dt>
              <dd>
                {document.fileUrl ? (
                  <a
                    className="document-file-link"
                    href={document.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open document
                    {document.fileFormat ? ` (${document.fileFormat})` : ''}{' '}
                    <ExternalLink aria-hidden />
                  </a>
                ) : document.filePath ? (
                  <span className="document-file-path">
                    {document.filePath}
                  </span>
                ) : (
                  'Not yet verified'
                )}
              </dd>
            </dl>
          </section>
        </div>

        <aside className="service-detail-aside">
          <section>
            <h2>Sources</h2>
            {sources.length > 0 ? (
              <ul>
                {sources.map(source => (
                  <li key={source.id}>
                    {source.url ? (
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title}
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                    <small>
                      {source.publisher}
                      {source.documentDate && ` — ${source.documentDate}`}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <span>Not yet verified</span>
            )}
          </section>

          <section>
            <h2>Review</h2>
            <dl>
              <dt>Last reviewed</dt>
              <dd>{reviewDate ?? 'Not yet verified'}</dd>
              <dt>Reviewed by</dt>
              <dd>{document.reviewedBy ?? 'Not yet verified'}</dd>
              <dt>Review cycle</dt>
              <dd>{document.reviewEveryDays} days</dd>
            </dl>
            <Link className="text-link" to="/corrections">
              Suggest a correction
            </Link>
          </section>
        </aside>
      </div>
    </article>
  );
}
