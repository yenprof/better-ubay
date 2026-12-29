import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import {
  loadPublishedOfficeById,
  loadPublishedOffices,
} from '../../data/browser/offices';
import { loadSources } from '../../data/browser/sources';
import type { Office, Source } from '../../domain/schemas';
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
  const office = params?.slug ? loadPublishedOfficeById(params.slug) : null;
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

export default function OfficeDetailRoute() {
  const { slug } = useParams();
  const { locale, messages, to } = useI18n();
  const page = messages.officeDetail;
  const notYetVerified = messages.common.notYetVerified;
  const office = loadPublishedOfficeById(slug ?? '');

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
    ? loadPublishedOffices().find(item => item.id === office.parentOfficeId) ??
      null
    : null;
  const sources: Source[] = loadSources().filter(source =>
    office.sourceIds.includes(source.id)
  );
  const reviewDate = office.lastReviewed
    ? new Date(office.lastReviewed).toLocaleDateString(dateLocale(locale))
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
            </dl>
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
              <dd>{office.reviewedBy ?? notYetVerified}</dd>
              <dt>{page.reviewCycle}</dt>
              <dd>
                {formatMessage(messages.common.days, {
                  count: office.reviewEveryDays,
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
