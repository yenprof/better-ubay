import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import { loadPublishedBarangayById } from '../../data/browser/barangays';
import { loadPublishedOfficials } from '../../data/browser/officials';
import { loadSources } from '../../data/browser/sources';
import { findPunongBarangay } from '../../data/officials';
import type { Source } from '../../domain/schemas';
import { dateLocale } from '../../i18n/locale';
import { buildPageMeta, buildRecordMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';
import BarangayDemography from '../../components/BarangayDemography';
import BarangayMap from '../../components/BarangayMap';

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
      `Verified details, PSGC code ${barangay.psgcCode}, and 2024 population ${barangay.population2024} for ${barangay.name}, ${barangay.municipality}.`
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

  const captain = findPunongBarangay(
    loadPublishedOfficials(),
    barangay.id
  );
  const phone = captain?.phone ?? null;
  const sourceIds = new Set([
    ...barangay.sourceIds,
    ...(captain?.sourceIds ?? []),
  ]);
  const sources: Source[] = loadSources().filter(source =>
    sourceIds.has(source.id)
  );
  const populationSource = sources.find(
    source => source.id === 'psa-2024-census-ubay-barangays'
  );
  const landSource = sources.find(
    source => source.id === 'ppdo-bohol-land-classification-ubay'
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

      <BarangayDemography
        barangay={barangay}
        populationSourceUrl={populationSource?.url ?? null}
        landSourceUrl={landSource?.url ?? null}
      />

      <div className="service-detail-grid barangay-detail-grid">
        <div className="service-detail-main">
          <BarangayMap barangay={barangay} />

          <section className="service-detail-section">
            <h2>{page.detailsHeading}</h2>
            <dl className="barangay-details">
              <dt>{page.psgcCode}</dt>
              <dd>{barangay.psgcCode}</dd>
              <dt>{page.municipality}</dt>
              <dd>{barangay.municipality}</dd>
              <dt>{page.captainLabel}</dt>
              <dd>
                <span className="barangay-official-name">
                  {captain ? captain.name : notYetVerified}
                </span>
                {phone ? (
                  <a
                    className="barangay-phone"
                    href={`tel:${phone.replaceAll(' ', '')}`}
                  >
                    {page.phoneLabel}: {phone}
                  </a>
                ) : (
                  <span className="barangay-phone barangay-phone-missing">
                    {page.phoneLabel}: {notYetVerified}
                  </span>
                )}
              </dd>
              <dt>{page.termLabel}</dt>
              <dd>{captain?.termText ?? notYetVerified}</dd>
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
