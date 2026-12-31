import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import {
  loadListedOfficeById,
  loadListedOffices,
} from '../../data/browser/offices';
import { loadListedServices } from '../../data/browser/services';
import { loadSources } from '../../data/browser/sources';
import type {
  Office,
  ServiceAudience,
  Source,
} from '../../domain/schemas';
import { groupServicesByAudience } from '../../domain/serviceGroups';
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
  const office = params?.slug ? loadListedOfficeById(params.slug) : null;
  if (office) {
    return buildRecordMeta(
      location.pathname,
      office.name,
      `Contact details and sources for ${office.name} in Ubay, Bohol.`
    );
  }
  return buildPageMeta(location.pathname, 'officeDetail');
}

function UnknownValue({
  value,
  fallback,
}: {
  value: string | null;
  fallback: string;
}) {
  return <>{value ?? fallback}</>;
}

function formatPageLabel(
  pages: number[] | null | undefined,
  singular: string,
  plural: string
): string | null {
  if (!pages || pages.length === 0) return null;
  const sorted = Array.from(new Set(pages)).sort((a, b) => a - b);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const isContiguous =
    first !== undefined &&
    last !== undefined &&
    last - first + 1 === sorted.length;
  const range = isContiguous
    ? first === last
      ? String(first)
      : `${first}–${last}`
    : sorted.join(', ');
  return formatMessage(sorted.length === 1 ? singular : plural, {
    pages: range,
  });
}

export default function OfficeDetailRoute() {
  const { slug } = useParams();
  const { locale, messages, to } = useI18n();
  const page = messages.officeDetail;
  const notYetVerified = messages.common.notYetVerified;
  const office = loadListedOfficeById(slug ?? '');

  if (!office) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">{page.notFoundKicker}</p>
        <h1>{page.notFoundTitle}</h1>
        <p>{page.notFoundDescription}</p>
        <Link className="button button-primary not-found-link" to={to('/government')}>
          {page.back}
        </Link>
      </section>
    );
  }

  const parentOffice: Office | null = office.parentOfficeId
    ? loadListedOffices().find(item => item.id === office.parentOfficeId) ??
      null
    : null;
  const sources: Source[] = loadSources().filter(source =>
    office.sourceIds.includes(source.id)
  );
  const relatedServices = loadListedServices().filter(
    service => service.officeId === office.id
  );
  const relatedServiceGroups = groupServicesByAudience(relatedServices);
  const audienceHeadings: Record<ServiceAudience, string> = {
    public: page.publicServicesHeading,
    staff: page.staffServicesHeading,
    barangay: page.barangayServicesHeading,
  };
  const reviewDate = office.lastReviewed
    ? new Date(office.lastReviewed).toLocaleDateString(dateLocale(locale))
    : null;
  const pdfPageLabel = formatPageLabel(
    office.sourcePdfPages,
    page.pdfPageSingular,
    page.pdfPagePlural
  );
  const printedPageLabel = formatPageLabel(
    office.printedCharterPages,
    page.printedCharterPageSingular,
    page.printedCharterPagePlural
  );
  const directoryLabel = office.directoryListing
    ? page[office.directoryListing === 'charter-directory'
        ? 'charterDirectory'
        : office.directoryListing === 'charter-service-section'
          ? 'charterServiceSection'
          : 'independent']
    : null;
  const confirmationLabel = office.verificationStatus
    ? messages.common.confirmationStatusLabels[office.verificationStatus]
    : null;

  return (
    <article className="directory-page service-detail">
      <Link className="service-back-link" to={to('/government')}>
        {page.back}
      </Link>
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{office.name}</h1>
        <p className="service-verification">
          {page.verificationLabel}{' '}
          <strong>{office.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>{page.contactDetails}</h2>
            <dl className="office-details">
              <dt>{page.address}</dt>
              <dd>
                <UnknownValue value={office.address} fallback={notYetVerified} />
              </dd>
              <dt>{page.phone}</dt>
              <dd>
                {office.phone ? (
                  <a href={`tel:${office.phone}`}>{office.phone}</a>
                ) : (
                  notYetVerified
                )}
              </dd>
              <dt>{page.email}</dt>
              <dd>
                {office.email ? (
                  <a href={`mailto:${office.email}`}>{office.email}</a>
                ) : (
                  notYetVerified
                )}
              </dd>
              <dt>{page.website}</dt>
              <dd>
                {office.website ? (
                  <a href={office.website} target="_blank" rel="noreferrer">
                    {messages.common.officialWebsite}
                  </a>
                ) : (
                  notYetVerified
                )}
              </dd>
              <dt>{page.parentOffice}</dt>
              <dd>
                {office.parentOfficeId === null ? (
                  notYetVerified
                ) : parentOffice ? (
                  <Link to={to(`/government/offices/${parentOffice.id}`)}>
                    {parentOffice.name}
                  </Link>
                ) : (
                  notYetVerified
                )}
              </dd>
              {directoryLabel && (
                <>
                  <dt>{page.directoryListing}</dt>
                  <dd>{directoryLabel}</dd>
                </>
              )}
              {confirmationLabel && (
                <>
                  <dt>{page.officeConfirmation}</dt>
                  <dd>{confirmationLabel}</dd>
                </>
              )}
              {office.verificationNote && (
                <>
                  <dt>{page.verificationNote}</dt>
                  <dd>{office.verificationNote}</dd>
                </>
              )}
            </dl>
          </section>

          <section className="service-detail-section">
            <h2>{page.relatedServices}</h2>
            {relatedServiceGroups.length > 0 ? (
              <div className="office-service-groups">
                {relatedServiceGroups.map(group => (
                  <section
                    className="office-service-group"
                    key={group.audience}
                    aria-labelledby={`office-services-${group.audience}`}
                  >
                    <h3 id={`office-services-${group.audience}`}>
                      {audienceHeadings[group.audience]}
                    </h3>
                    <ul className="service-related-list">
                      {group.services.map(service => (
                        <li key={service.id}>
                          <Link to={to(`/services/${service.id}`)}>
                            {service.title}
                          </Link>
                          {(service.status === 'draft' ||
                            service.verification === 'unverified') && (
                            <span className="status-badge status-badge-unverified">
                              {notYetVerified}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <p>{page.noRelatedServices}</p>
            )}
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
                      {pdfPageLabel && ` · ${pdfPageLabel}`}
                      {printedPageLabel && ` · ${printedPageLabel}`}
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
              {office.extractionDate && (
                <>
                  <dt>{page.extractionDate}</dt>
                  <dd>
                    <time dateTime={office.extractionDate}>
                      {office.extractionDate}
                    </time>
                  </dd>
                </>
              )}
              <dt>{page.lastReviewed}</dt>
              <dd>{reviewDate ?? notYetVerified}</dd>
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
