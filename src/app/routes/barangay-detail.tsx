import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import {
  loadPublishedBarangayById,
  loadSources,
} from '../../data/browserLoaders';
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
  const barangay = params?.slug
    ? loadPublishedBarangayById(params.slug)
    : null;
  if (barangay) {
    return buildRecordMeta(
      location.pathname,
      barangay.name,
      `Verified details and PSGC code ${barangay.psgcCode} for ${barangay.name}, ${barangay.municipality}.`
    );
  }
  return buildPageMeta(location.pathname, 'barangayDetail');
}

export default function BarangayDetailRoute() {
  const { slug } = useParams();
  const { locale, messages, to } = useI18n();
  const page = messages.barangayDetail;
  const notYetVerified = messages.common.notYetVerified;
  const barangay = loadPublishedBarangayById(slug ?? '');

  if (!barangay) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">{page.notFoundKicker}</p>
        <h1>{page.notFoundTitle}</h1>
        <p>{page.notFoundDescription}</p>
        <Link
          className="button button-primary not-found-link"
          to={to('/barangays')}
        >
          {page.back}
        </Link>
      </section>
    );
  }

  const sources: Source[] = loadSources().filter(source =>
    barangay.sourceIds.includes(source.id)
  );
  const reviewDate = barangay.lastReviewed
    ? new Date(barangay.lastReviewed).toLocaleDateString(dateLocale(locale))
    : null;

  return (
    <article className="directory-page service-detail">
      <Link className="service-back-link" to={to('/barangays')}>
        {page.back}
      </Link>
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{barangay.name}</h1>
        <p className="service-verification">
          {page.verificationLabel}{' '}
          <strong>{barangay.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>{page.detailsHeading}</h2>
            <dl className="barangay-details">
              <dt>{page.psgcCode}</dt>
              <dd>{barangay.psgcCode}</dd>
              <dt>{page.municipality}</dt>
              <dd>{barangay.municipality}</dd>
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
              <dd>{barangay.reviewedBy ?? notYetVerified}</dd>
              <dt>{page.reviewCycle}</dt>
              <dd>
                {formatMessage(messages.common.days, {
                  count: barangay.reviewEveryDays,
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
