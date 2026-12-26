import { Link, useParams } from 'react-router';
import {
  loadPublishedOfficeById,
  loadPublishedServiceById,
  loadSources,
} from '../../data/browserLoaders';
import type { Office, Service, Source } from '../../domain/schemas';

interface ServiceDetailData {
  service: Service | null;
  office: Office | null;
  sources: Source[];
}

export function meta() {
  return [
    { title: 'Service Guide | Better Ubay' },
    {
      name: 'description',
      content: 'Review requirements, cost, steps, office contact, and sources for a verified service guide.',
    },
  ];
}

function UnknownValue({ value }: { value: string | null }) {
  return <>{value ?? 'Not yet verified'}</>;
}

function StringList({
  values,
}: {
  values: string[] | null;
}) {
  if (!values || values.length === 0) {
    return <span>Not yet verified</span>;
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
        <p className="section-kicker">Service not found</p>
        <h1>Verified guide unavailable</h1>
        <p>
          This service has not been published or does not exist in Better
          Ubay&apos;s verified content.
        </p>
        <Link className="button button-primary not-found-link" to="/services">
          Return to services
        </Link>
      </section>
    );
  }

  const reviewDate = service.lastReviewed
    ? new Date(service.lastReviewed).toLocaleDateString('en-PH')
    : null;

  return (
    <article className="directory-page service-detail">
      <div className="directory-heading">
        <p className="section-kicker">{service.category}</p>
        <h1>{service.title}</h1>
        <p>
          Verification status:{' '}
          <strong>{service.verification.replaceAll('-', ' ')}</strong>
        </p>
      </div>

      <div className="service-detail-grid">
        <div className="service-detail-main">
          <section className="service-detail-section">
            <h2>Requirements</h2>
            <StringList values={service.requirements} />
          </section>

          <section className="service-detail-section">
            <h2>Who can apply</h2>
            <UnknownValue value={service.whoCanApply} />
          </section>

          <section className="service-detail-section">
            <h2>Cost</h2>
            {service.fees === null ? (
              <span>Not yet verified</span>
            ) : service.fees.length === 0 ? (
              <span>Confirmed free</span>
            ) : (
              <StringList values={service.fees} />
            )}
          </section>

          <section className="service-detail-section">
            <h2>Steps</h2>
            <StringList values={service.steps} />
          </section>

          <section className="service-detail-section">
            <h2>Processing time</h2>
            <UnknownValue value={service.processingTime} />
          </section>
        </div>

        <aside className="service-detail-aside">
          <section>
            <h2>Place</h2>
            {office ? (
              <>
                <Link to={`/government/offices/${office.id}`}>
                  <strong>{office.name}</strong>
                </Link>
                <UnknownValue value={office.address} />
                {office.phone && <a href={`tel:${office.phone}`}>{office.phone}</a>}
                {office.email && <a href={`mailto:${office.email}`}>{office.email}</a>}
                {office.website && (
                  <a href={office.website} target="_blank" rel="noreferrer">
                    Official website
                  </a>
                )}
              </>
            ) : (
              <span>Not yet verified</span>
            )}
          </section>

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
                      {source.documentDate &&
                        ` — ${source.documentDate}`}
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
              <dd>{service.reviewedBy ?? 'Not yet verified'}</dd>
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
