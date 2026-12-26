import { Link, useParams } from 'react-router';
import {
  loadPublishedOfficeById,
  loadPublishedOffices,
  loadSources,
} from '../../data/browserLoaders';
import type { Office, Source } from '../../domain/schemas';

export function meta() {
  return [
    { title: 'Office Details | Better Ubay' },
    {
      name: 'description',
      content:
        'Review verified public office contact details, review dates, and sources for Ubay, Bohol.',
    },
  ];
}

function UnknownValue({ value }: { value: string | null }) {
  return <>{value ?? 'Not yet verified'}</>;
}

export default function OfficeDetailRoute() {
  const { slug } = useParams();
  const office = loadPublishedOfficeById(slug ?? '');

  if (!office) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">Office not found</p>
        <h1>Verified office unavailable</h1>
        <p>
          This office has not been published or does not exist in Better
          Ubay&apos;s verified content.
        </p>
        <Link className="button button-primary not-found-link" to="/government">
          Return to offices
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
    ? new Date(office.lastReviewed).toLocaleDateString('en-PH')
    : null;

  return (
    <article className="directory-page service-detail">
      <div className="directory-heading">
        <p className="section-kicker">Municipal office</p>
        <h1>{office.name}</h1>
        <p>
          Verification status:{' '}
          <strong>{office.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>Contact details</h2>
            <dl className="office-details">
              <dt>Address</dt>
              <dd>
                <UnknownValue value={office.address} />
              </dd>
              <dt>Phone</dt>
              <dd>
                {office.phone ? (
                  <a href={`tel:${office.phone}`}>{office.phone}</a>
                ) : (
                  'Not yet verified'
                )}
              </dd>
              <dt>Email</dt>
              <dd>
                {office.email ? (
                  <a href={`mailto:${office.email}`}>{office.email}</a>
                ) : (
                  'Not yet verified'
                )}
              </dd>
              <dt>Website</dt>
              <dd>
                {office.website ? (
                  <a href={office.website} target="_blank" rel="noreferrer">
                    Official website
                  </a>
                ) : (
                  'Not yet verified'
                )}
              </dd>
              <dt>Parent office</dt>
              <dd>
                {office.parentOfficeId === null ? (
                  'Not yet verified'
                ) : parentOffice ? (
                  <Link to={`/government/offices/${parentOffice.id}`}>
                    {parentOffice.name}
                  </Link>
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
              <dd>{office.reviewedBy ?? 'Not yet verified'}</dd>
              <dt>Review cycle</dt>
              <dd>{office.reviewEveryDays} days</dd>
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
