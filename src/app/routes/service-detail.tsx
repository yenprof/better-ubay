import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import { loadPublishedOfficeById } from '../../data/browser/offices';
import { loadPublishedServiceById } from '../../data/browser/services';
import { loadSources } from '../../data/browser/sources';
import type { Office, Service, Source } from '../../domain/schemas';
import { dateLocale } from '../../i18n/locale';
import { buildPageMeta, buildRecordMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

interface ServiceDetailData {
  service: Service | null;
  office: Office | null;
  sources: Source[];
}

export function meta({
  location,
  params,
}: {
  location: { pathname: string };
  params?: { slug?: string };
}) {
  const service = params?.slug ? loadPublishedServiceById(params.slug) : null;
  if (service) {
    return buildRecordMeta(
      location.pathname,
      service.title,
      `${service.title} (${service.category}) in Ubay, Bohol.`
    );
  }
  return buildPageMeta(location.pathname, 'serviceDetail');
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

function StringList({
  values,
  fallback,
}: {
  values: string[] | null;
  fallback: string;
}) {
  if (!values || values.length === 0) {
    return <span>{fallback}</span>;
  }

  return (
    <ul>
      {values.map(value => (
        <li key={value}>{value}</li>
      ))}
    </ul>
  );
}

export default function ServiceDetailRoute() {
  const { slug } = useParams();
  const { locale, messages, to } = useI18n();
  const page = messages.serviceDetail;
  const notYetVerified = messages.common.notYetVerified;
  const resolvedService = loadPublishedServiceById(slug ?? '');
  const data: ServiceDetailData = resolvedService
    ? {
        service: resolvedService,
        office: loadPublishedOfficeById(resolvedService.officeId),
        sources: loadSources().filter(source =>
          resolvedService.sourceIds.includes(source.id)
        ),
      }
    : { service: null, office: null, sources: [] };

  const { service, office, sources } = data;

  if (!service) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">{page.notFoundKicker}</p>
        <h1>{page.notFoundTitle}</h1>
        <p>{page.notFoundDescription}</p>
        <Link className="button button-primary not-found-link" to={to('/services')}>
          {page.back}
        </Link>
      </section>
    );
  }

  const reviewDate = service.lastReviewed
    ? new Date(service.lastReviewed).toLocaleDateString(dateLocale(locale))
    : null;

  return (
    <article className="directory-page service-detail">
      <Link className="service-back-link" to={to('/services')}>
        {page.back}
      </Link>
      <div className="directory-heading">
        <p className="section-kicker">{service.category}</p>
        <h1>{service.title}</h1>
        <p className="service-verification">
          {page.verificationLabel}{' '}
          <strong>{service.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      {locale === 'ceb' && (
        <p className="translation-notice" role="note">
          {page.unreviewedGuideNotice}
        </p>
      )}

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>{page.requirements}</h2>
            <StringList
              values={service.requirements}
              fallback={notYetVerified}
            />
          </section>

          <section className="service-detail-section">
            <h2>{page.whoCanApply}</h2>
            <UnknownValue
              value={service.whoCanApply}
              fallback={notYetVerified}
            />
          </section>

          <section className="service-detail-section">
            <h2>{page.cost}</h2>
            {service.fees === null ? (
              <span>{notYetVerified}</span>
            ) : service.fees.length === 0 ? (
              <span>{page.confirmedFree}</span>
            ) : (
              <StringList values={service.fees} fallback={notYetVerified} />
            )}
          </section>

          <section className="service-detail-section">
            <h2>{page.steps}</h2>
            <StringList values={service.steps} fallback={notYetVerified} />
          </section>

          <section className="service-detail-section">
            <h2>{page.processingTime}</h2>
            <UnknownValue
              value={service.processingTime}
              fallback={notYetVerified}
            />
          </section>
        </div>

        <aside className="service-detail-aside">
          <section>
            <h2>{page.place}</h2>
            {office ? (
              <>
                <Link to={to(`/government/offices/${office.id}`)}>
                  <strong>{office.name}</strong>
                </Link>
                <UnknownValue
                  value={office.address}
                  fallback={notYetVerified}
                />
                {office.phone && <a href={`tel:${office.phone}`}>{office.phone}</a>}
                {office.email && <a href={`mailto:${office.email}`}>{office.email}</a>}
                {office.website && (
                  <a href={office.website} target="_blank" rel="noreferrer">
                    {messages.common.officialWebsite}
                  </a>
                )}
              </>
            ) : (
              <span>{notYetVerified}</span>
            )}
          </section>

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
                      {source.documentDate &&
                        ` — ${source.documentDate}`}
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
              <dd>{service.reviewedBy ?? notYetVerified}</dd>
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
