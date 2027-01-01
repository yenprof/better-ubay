import { ArrowRight } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { loadPublishedOfficials } from '../../data/browser/officials';
import { loadListedOffices } from '../../data/browser/offices';
import { loadListedServices } from '../../data/browser/services';
import { loadSources } from '../../data/browser/sources';
import {
  formatPublicOfficialName,
  isMunicipalOfficial,
} from '../../data/officials';
import type { Office, Source } from '../../domain/schemas';
import { countServicesByOffice } from '../../domain/serviceGroups';
import { formatMessage } from '../../i18n/locale';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

const SB_MEMBER_POSITION = 'SB Member';
const EX_OFFICIO_GROUP = 'Ex-Officio SB Member';
const exOfficioPositions = new Set([
  'Association of Barangay Councils (ABC) President',
  'Municipal Federation of Sangguniang Kabataan President',
]);
const officialPositionOrder = [
  'Mayor',
  'Vice Mayor',
  SB_MEMBER_POSITION,
  EX_OFFICIO_GROUP,
];
const internalOfficialSourceIds = new Set([
  'ubay-2026-succession-confirmation',
  'ubay-2026-sb-roster',
]);

function officialGroupKey(position: string): string {
  return exOfficioPositions.has(position) ? EX_OFFICIO_GROUP : position;
}

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'government');
}

export default function GovernmentRoute() {
  const { messages, to } = useI18n();
  const page = messages.governmentPage;
  const common = messages.common;
  const notYetVerified = common.notYetVerified;
  const offices = loadListedOffices();
  const serviceCountByOffice = countServicesByOffice(loadListedServices());
  const officeById = new Map(offices.map(office => [office.id, office]));
  const officials = loadPublishedOfficials().filter(isMunicipalOfficial);
  const officialsByPosition = new Map<string, typeof officials>();
  for (const official of officials) {
    const groupKey = officialGroupKey(official.position);
    const positionGroup = officialsByPosition.get(groupKey) ?? [];
    positionGroup.push(official);
    officialsByPosition.set(groupKey, positionGroup);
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
  const charterDirectoryOffices = offices.filter(
    office =>
      (office.directoryListing ?? 'charter-directory') === 'charter-directory'
  );
  const additionalOffices = offices.filter(
    office =>
      (office.directoryListing ?? 'charter-directory') !== 'charter-directory'
  );
  const renderOfficeCard = (office: Office) => {
    const serviceCount = serviceCountByOffice.get(office.id) ?? 0;
    const isCharterDirectory =
      (office.directoryListing ?? 'charter-directory') === 'charter-directory';
    const serviceCountLabel = formatMessage(
      serviceCount === 1
        ? common.serviceCountSingular
        : common.serviceCountPlural,
      { count: serviceCount }
    );

    return (
      <Link
        key={office.id}
        className="directory-card"
        to={to(`/government/offices/${office.id}`)}
      >
        <div>
          <h2>{office.name}</h2>
          <span>
            {office.address ?? notYetVerified}
            {(office.status === 'draft' ||
              office.verification === 'unverified') &&
              office.address !== null &&
              !isCharterDirectory &&
              ` · ${notYetVerified}`}
          </span>
          <span className="directory-card-service-count">
            {serviceCountLabel}
          </span>
        </div>
        <ArrowRight aria-hidden />
      </Link>
    );
  };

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
          <div className="office-directory-groups">
            {charterDirectoryOffices.length > 0 && (
              <div
                className="office-directory-group"
                aria-labelledby="charter-offices-heading"
              >
                <h3 id="charter-offices-heading">
                  {page.charterOfficesHeading}
                </h3>
                <div className="directory-grid">
                  {charterDirectoryOffices.map(renderOfficeCard)}
                </div>
              </div>
            )}
            {additionalOffices.length > 0 && (
              <div
                className="office-directory-group"
                aria-labelledby="additional-offices-heading"
              >
                <h3 id="additional-offices-heading">
                  {page.additionalOfficesHeading}
                </h3>
                <p className="office-directory-description">
                  {page.additionalOfficesDescription}
                </p>
                <div className="directory-grid">
                  {additionalOffices.map(renderOfficeCard)}
                </div>
              </div>
            )}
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
                <h3 id={`official-position-${groupIndex}`}>
                  {position === SB_MEMBER_POSITION
                    ? page.sbMembersHeading
                    : position === EX_OFFICIO_GROUP
                      ? page.exOfficioSbMembersHeading
                      : position}
                </h3>
                <ul className="official-list">
                  {positionOfficials.map(official => {
                    const termYears = official.termText?.match(/\d{4}/g) ?? [];
                    const isExOfficio = exOfficioPositions.has(
                      official.position
                    );
                    const isSbMember =
                      official.position === SB_MEMBER_POSITION || isExOfficio;
                    const office = official.officeId
                      ? (officeById.get(official.officeId) ?? null)
                      : null;
                    const officialSources = official.sourceIds
                      .filter(
                        sourceId => !internalOfficialSourceIds.has(sourceId)
                      )
                      .map(sourceId => sourceById.get(sourceId))
                      .filter(
                        (source): source is Source => source !== undefined
                      );

                    return (
                      <li className="official-list-item" key={official.id}>
                        <article className="official-list-entry">
                          <div className="official-identity">
                            <h4>{formatPublicOfficialName(official.name)}</h4>
                            {isExOfficio && (
                              <p className="official-role">{official.position}</p>
                            )}
                          </div>
                          <dl className="official-details">
                            <dt>
                              {isSbMember
                                ? page.officialCommitteeChairmanship
                                : page.officialOffice}
                            </dt>
                            <dd>
                              {isSbMember ? (
                                notYetVerified
                              ) : office ? (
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
                                  {official.termStart.slice(0, 4)}
                                </time>
                              ) : (
                                (termYears[0] ?? notYetVerified)
                              )}
                            </dd>
                            <dt>{page.officialTermEnd}</dt>
                            <dd>
                              {official.termEnd ? (
                                <time dateTime={official.termEnd}>
                                  {official.termEnd.slice(0, 4)}
                                </time>
                              ) : (
                                (termYears[1] ?? notYetVerified)
                              )}
                            </dd>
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
