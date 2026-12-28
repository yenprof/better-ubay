import { ArrowRight } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import {
  loadPublishedOfficials,
  loadPublishedOffices,
  loadSources,
} from '../../data/browserLoaders';
import { isMunicipalOfficial } from '../../data/officials';
import type { Source } from '../../domain/schemas';
import { dateLocale } from '../../i18n/locale';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

const officialPositionOrder = ['Mayor', 'Vice Mayor', 'SB Member'];

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'government');
}

export default function GovernmentRoute() {
  const { locale, messages, to } = useI18n();
  const page = messages.governmentPage;
  const notYetVerified = messages.common.notYetVerified;
  const offices = loadPublishedOffices();
  const officeById = new Map(offices.map(office => [office.id, office]));
  const officials = loadPublishedOfficials().filter(isMunicipalOfficial);
  const officialsByPosition = new Map<string, typeof officials>();
  for (const official of officials) {
    const positionGroup = officialsByPosition.get(official.position) ?? [];
    positionGroup.push(official);
    officialsByPosition.set(official.position, positionGroup);
  }
  const officialGroups = Array.from(officialsByPosition.entries()).sort(
    ([firstPosition], [secondPosition]) => {
      const firstIndex = officialPositionOrder.indexOf(firstPosition);
      const secondIndex = officialPositionOrder.indexOf(secondPosition);
      const firstRank =
        firstIndex === -1 ? officialPositionOrder.length : firstIndex;
      const secondRank =
        secondIndex === -1 ? officialPositionOrder.length : secondIndex;

      return firstRank - secondRank || firstPosition.localeCompare(secondPosition);
    }
  );
  const sourceById = new Map(loadSources().map(source => [source.id, source]));

  const formatReviewDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale(locale));

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      <section className="government-section" aria-labelledby="offices-heading">
        <h2 id="offices-heading">{page.officesHeading}</h2>
        {offices.length === 0 ? (
          <div className="directory-empty" role="status">
            <h3>{page.officesEmptyTitle}</h3>
            <Link
              className="text-link directory-empty-action"
              to={to('/corrections')}
            >
              {page.action} <ArrowRight aria-hidden />
            </Link>
            <p>{page.officesEmptyDescription}</p>
          </div>
        ) : (
          <div className="directory-grid">
            {offices.map(office => (
              <Link
                key={office.id}
                className="directory-card"
                to={to(`/government/offices/${office.id}`)}
              >
                <div>
                  <h2>{office.name}</h2>
                  <span>{office.address ?? page.addressNotVerified}</span>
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
        <h2 id="officials-heading">{page.officialsHeading}</h2>
        {officials.length === 0 ? (
          <div className="directory-empty" role="status">
            <h3>{page.officialsEmptyTitle}</h3>
            <Link
              className="text-link directory-empty-action"
              to={to('/corrections')}
            >
              {page.action} <ArrowRight aria-hidden />
            </Link>
            <p>{page.officialsEmptyDescription}</p>
          </div>
        ) : (
          <div className="official-roster">
            {officialGroups.map(([position, positionOfficials], groupIndex) => (
              <section
                className="official-position-group"
                aria-labelledby={`official-position-${groupIndex}`}
                key={position}
              >
                <h3 id={`official-position-${groupIndex}`}>{position}</h3>
                <ul className="official-list">
                  {positionOfficials.map(official => {
                    const office = official.officeId
                      ? (officeById.get(official.officeId) ?? null)
                      : null;
                    const officialSources = official.sourceIds
                      .map(sourceId => sourceById.get(sourceId))
                      .filter(
                        (source): source is Source => source !== undefined
                      );
                    const reviewDate = official.lastReviewed
                      ? formatReviewDate(official.lastReviewed)
                      : null;

                    return (
                      <li className="official-list-item" key={official.id}>
                        <article className="official-list-entry">
                          <h4>{official.name}</h4>
                          <dl className="official-details">
                            <dt>{page.officialOffice}</dt>
                            <dd>
                              {office ? (
                                <Link to={to(`/government/offices/${office.id}`)}>
                                  {office.name}
                                </Link>
                              ) : (
                                notYetVerified
                              )}
                            </dd>
                            <dt>{page.officialTermStart}</dt>
                            <dd>
                              {official.termStart ? (
                                <time dateTime={official.termStart}>
                                  {official.termStart}
                                </time>
                              ) : (
                                notYetVerified
                              )}
                            </dd>
                            <dt>{page.officialTermEnd}</dt>
                            <dd>
                              {official.termEnd ? (
                                <time dateTime={official.termEnd}>
                                  {official.termEnd}
                                </time>
                              ) : (
                                notYetVerified
                              )}
                            </dd>
                            <dt>{page.officialHoldover}</dt>
                            <dd>
                              {official.holdover
                                ? page.officialYes
                                : page.officialNo}
                            </dd>
                            <dt>{page.officialVerification}</dt>
                            <dd>{official.verification.replaceAll('-', ' ')}</dd>
                            <dt>{page.officialLastReviewed}</dt>
                            <dd>{reviewDate ?? notYetVerified}</dd>
                            <dt>{page.officialSources}</dt>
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
                                notYetVerified
                              )}
                            </dd>
                          </dl>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
