import { Link, useParams } from 'react-router';
import {
  loadPublishedBarangayById,
  loadSources,
} from '../../data/browserLoaders';
import type { Source } from '../../domain/schemas';

export function meta() {
  return [
    { title: 'Barangay Details | Better Ubay' },
    {
      name: 'description',
      content:
        'Review verified barangay names, PSGC codes, review dates, and sources for Ubay, Bohol.',
    },
  ];
}

export default function BarangayDetailRoute() {
  const { slug } = useParams();
  const barangay = loadPublishedBarangayById(slug ?? '');

  if (!barangay) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">Barangay not found</p>
        <h1>Verified barangay unavailable</h1>
        <p>
          This barangay has not been published or does not exist in Better
          Ubay&apos;s verified content.
        </p>
        <Link
          className="button button-primary not-found-link"
          to="/barangays"
        >
          Return to barangays
        </Link>
      </section>
    );
  }

  const sources: Source[] = loadSources().filter(source =>
    barangay.sourceIds.includes(source.id)
  );
  const reviewDate = barangay.lastReviewed
    ? new Date(barangay.lastReviewed).toLocaleDateString('en-PH')
    : null;

  return (
    <article className="directory-page service-detail">
      <div className="directory-heading">
        <p className="section-kicker">Barangay</p>
        <h1>{barangay.name}</h1>
        <p>
          Verification status:{' '}
          <strong>{barangay.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>Barangay details</h2>
            <dl className="barangay-details">
              <dt>PSGC code</dt>
              <dd>{barangay.psgcCode}</dd>
              <dt>Municipality</dt>
              <dd>{barangay.municipality}</dd>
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
              <dd>{barangay.reviewedBy ?? 'Not yet verified'}</dd>
              <dt>Review cycle</dt>
              <dd>{barangay.reviewEveryDays} days</dd>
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
