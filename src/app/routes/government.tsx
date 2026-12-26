import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import {
  loadPublishedOfficials,
  loadPublishedOffices,
  loadSources,
} from '../../data/browserLoaders';
import type { Source } from '../../domain/schemas';

function formatReviewDate(value: string) {
  return new Date(value).toLocaleDateString('en-PH');
}

export function meta() {
  return [
    { title: 'Government | Better Ubay' },
    {
      name: 'description',
      content:
        'Browse verified municipal office records, public officials, terms, and source-backed information for Ubay, Bohol.',
    },
  ];
}

export default function GovernmentRoute() {
  const offices = loadPublishedOffices();
  const officeById = new Map(offices.map(office => [office.id, office]));
  const officials = loadPublishedOfficials();
  const sourceById = new Map(loadSources().map(source => [source.id, source]));

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">Government</p>
        <h1>Municipal offices and public officials</h1>
        <p>
          Verified public office records, official terms, and source-backed
          contact information for Ubay, Bohol.
        </p>
      </div>

      <section className="government-section" aria-labelledby="offices-heading">
        <h2 id="offices-heading">Offices</h2>
        {offices.length === 0 ? (
          <div className="directory-empty" role="status">
            <h3>No verified offices yet</h3>
            <p>
              Better Ubay has not published a verified office record. Check
              official municipal channels or report a source-backed office.
            </p>
            <Link className="text-link" to="/corrections">
              Report missing or outdated information <ArrowRight aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="directory-grid">
            {offices.map(office => (
              <Link
                key={office.id}
                className="directory-card"
                to={`/government/offices/${office.id}`}
              >
                <div>
                  <h2>{office.name}</h2>
                  <span>{office.address ?? 'Address not yet verified'}</span>
                </div>
                <ArrowRight aria-hidden />
              </Link>
            ))}
          </div>
        )}
      </section>

      <section
        className="government-section"
        aria-labelledby="officials-heading"
      >
        <h2 id="officials-heading">Public officials</h2>
        {officials.length === 0 ? (
          <div className="directory-empty" role="status">
            <h3>No verified officials yet</h3>
            <p>
              Better Ubay has not published a verified official record. Check
              official municipal channels or report a source-backed official.
            </p>
            <Link className="text-link" to="/corrections">
              Report missing or outdated information <ArrowRight aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="official-grid">
            {officials.map(official => {
              const office = officeById.get(official.officeId) ?? null;
              const officialSources = official.sourceIds
                .map(sourceId => sourceById.get(sourceId))
                .filter((source): source is Source => source !== undefined);
              const reviewDate = official.lastReviewed
                ? formatReviewDate(official.lastReviewed)
                : null;

              return (
                <article className="official-card" key={official.id}>
                  <h3>{official.name}</h3>
                  <p className="official-position">{official.position}</p>
                  <dl className="official-details">
                    <dt>Office</dt>
                    <dd>
                      {office ? (
                        <Link to={`/government/offices/${office.id}`}>
                          {office.name}
                        </Link>
                      ) : (
                        'Not yet verified'
                      )}
                    </dd>
                    <dt>Term start</dt>
                    <dd>
                      <time dateTime={official.termStart}>
                        {official.termStart}
                      </time>
                    </dd>
                    <dt>Term end</dt>
                    <dd>
                      {official.termEnd ? (
                        <time dateTime={official.termEnd}>
                          {official.termEnd}
                        </time>
                      ) : (
                        'Not yet verified'
                      )}
                    </dd>
                    <dt>Holdover</dt>
                    <dd>{official.holdover ? 'Yes' : 'No'}</dd>
                    <dt>Verification</dt>
                    <dd>{official.verification.replaceAll('-', ' ')}</dd>
                    <dt>Last reviewed</dt>
                    <dd>{reviewDate ?? 'Not yet verified'}</dd>
                    <dt>Sources</dt>
                    <dd>
                      {officialSources.length > 0 ? (
                        <ul className="official-sources">
                          {officialSources.map(source => (
                            <li key={source.id}>
                              {source.url ? (
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {source.title}
                                </a>
                              ) : (
                                source.title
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
                        'Not yet verified'
                      )}
                    </dd>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
