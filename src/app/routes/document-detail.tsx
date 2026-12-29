import { ExternalLink } from 'lucide-react';
import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import { loadPublishedDocumentById } from '../../data/browser/documents';
import { loadPublishedOfficeById } from '../../data/browser/offices';
import { loadSources } from '../../data/browser/sources';
import { publicDocumentFileUrl } from '../../domain/documentFiles';
import type { Source } from '../../domain/schemas';
import { dateLocale, formatMessage } from '../../i18n/locale';
import { buildPageMeta, buildRecordMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
  params,
}: {
  location: { pathname: string };
  params?: { slug?: string };
}) {
  const document = params?.slug
    ? loadPublishedDocumentById(params.slug)
    : null;
  if (document) {
    return buildRecordMeta(
      location.pathname,
      document.title,
      `${document.documentType} published by ${document.publisher}.`
    );
  }
  return buildPageMeta(location.pathname, 'documentDetail');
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
  const { locale, messages, to } = useI18n();
  const page = messages.documentDetail;
  const notYetVerified = messages.common.notYetVerified;
  const document = loadPublishedDocumentById(slug ?? '');

  if (!document) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">{page.notFoundKicker}</p>
        <h1>{page.notFoundTitle}</h1>
        <p>{page.notFoundDescription}</p>
        <Link
          className="button button-primary not-found-link"
          to={to('/transparency')}
        >
          {page.back}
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
    ? new Date(document.lastReviewed).toLocaleDateString(dateLocale(locale))
    : null;
  const fileSize = formatFileSize(document.fileSizeBytes);
  const localFileUrl = publicDocumentFileUrl(document.filePath);

  return (
    <article className="directory-page service-detail">
      <Link className="service-back-link" to={to('/transparency')}>
        {page.back}
      </Link>
      <div className="directory-heading">
        <p className="section-kicker">{document.documentType}</p>
        <h1>{document.title}</h1>
        <p className="service-verification">
          {page.verificationLabel}{' '}
          <strong>{document.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>{page.detailsHeading}</h2>
            <dl className="document-details">
              <dt>{page.documentType}</dt>
              <dd>{document.documentType}</dd>
              <dt>{page.publisher}</dt>
              <dd>{document.publisher}</dd>
              <dt>{page.fiscalYear}</dt>
              <dd>{document.fiscalYear ?? notYetVerified}</dd>
              <dt>{page.documentDate}</dt>
              <dd>
                {document.documentDate ? (
                  <time dateTime={document.documentDate}>
                    {document.documentDate}
                  </time>
                ) : (
                  notYetVerified
                )}
              </dd>
              <dt>{page.office}</dt>
              <dd>
                {document.officeId === null ? (
                  notYetVerified
                ) : office ? (
                  <Link to={to(`/government/offices/${office.id}`)}>
                    {office.name}
                  </Link>
                ) : (
                  notYetVerified
                )}
              </dd>
              <dt>{page.fileFormat}</dt>
              <dd>{document.fileFormat ?? notYetVerified}</dd>
              <dt>{page.fileSize}</dt>
              <dd>{fileSize ?? notYetVerified}</dd>
              <dt>{page.documentFile}</dt>
              <dd>
                {document.fileUrl ? (
                  <a
                    className="document-file-link"
                    href={document.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {page.openDocument}
                    {document.fileFormat ? ` (${document.fileFormat})` : ''}{' '}
                    <ExternalLink aria-hidden />
                  </a>
                ) : localFileUrl ? (
                  <a
                    className="document-file-link"
                    href={localFileUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {page.openDocument}
                    {document.fileFormat ? ` (${document.fileFormat})` : ''}{' '}
                    <ExternalLink aria-hidden />
                  </a>
                ) : document.filePath ? (
                  <span className="document-file-path">
                    {document.filePath}
                  </span>
                ) : (
                  notYetVerified
                )}
              </dd>
            </dl>
            <p className="document-disclaimer">{page.copyDisclaimer}</p>
          </section>
        </div>

        <aside className="service-detail-aside">
          <section>
            <h2>{page.sources}</h2>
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
              <span>{notYetVerified}</span>
            )}
          </section>

          <section>
            <h2>{page.review}</h2>
            <dl>
              <dt>{page.lastReviewed}</dt>
              <dd>{reviewDate ?? notYetVerified}</dd>
              <dt>{page.reviewedBy}</dt>
              <dd>{document.reviewedBy ?? notYetVerified}</dd>
              <dt>{page.reviewCycle}</dt>
              <dd>
                {formatMessage(messages.common.days, {
                  count: document.reviewEveryDays,
                })}
              </dd>
            </dl>
            <Link className="text-link" to={to('/corrections')}>
              {page.suggestCorrection}
            </Link>
          </section>
        </aside>
      </div>
    </article>
  );
}
