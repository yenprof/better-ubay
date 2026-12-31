import { ArrowRight } from 'lucide-react';
import { Link } from './RouteTransition';
import type { Service } from '../domain/schemas';
import { groupServicesByOffice } from '../domain/serviceGroups';
import { formatMessage } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';

export default function ServiceDirectoryList({
  services,
  officeNames,
  includeEmptyOffices = false,
}: {
  services: Service[];
  officeNames?: Map<string, string>;
  includeEmptyOffices?: boolean;
}) {
  const { messages, to, locale } = useI18n();
  const page = messages.servicesPage;
  const common = messages.common;
  const notYetVerified = common.notYetVerified;
  const officeIds = officeNames ? Array.from(officeNames.keys()) : [];
  const groups = groupServicesByOffice(services, officeIds, {
    includeEmpty: includeEmptyOffices,
  });
  const categoryLabel = (category: string) =>
    (page.categoryLabels as Record<string, string>)[category] ?? category;
  const serviceTitle = (service: Service) =>
    locale === 'ceb' && service.titleCeb ? service.titleCeb : service.title;
  const serviceSummary = (service: Service) =>
    locale === 'ceb' && service.summaryCeb ? service.summaryCeb : service.summary;

  return (
    <div className="service-office-directory">
      {groups.map(group => {
        const officeName = officeNames?.get(group.officeId) ?? group.officeId;
        const headingId = `service-office-${group.officeId}`;
        const countLabel = formatMessage(
          group.services.length === 1
            ? common.serviceCountSingular
            : common.serviceCountPlural,
          { count: group.services.length }
        );

        return (
          <section
            className="service-office-group"
            aria-labelledby={headingId}
            key={group.officeId}
          >
            <div className="service-office-heading">
              <h2 id={headingId}>
                <Link to={to(`/government/offices/${group.officeId}`)}>
                  {officeName}
                </Link>
              </h2>
              <span className="service-office-count">{countLabel}</span>
            </div>
            {group.services.length === 0 ? (
              <p className="service-office-empty">{page.noOfficeServices}</p>
            ) : (
              <ul className="service-list">
                {group.services.map(service => {
                  const isUnverified =
                    service.status === 'draft' ||
                    service.verification === 'unverified';

                  return (
                    <li className="service-list-item" key={service.id}>
                      <Link
                        className="service-list-link"
                        to={to(`/services/${service.id}`)}
                      >
                        <span className="service-list-copy">
                          <strong className="service-list-title">
                            {serviceTitle(service)}
                          </strong>
                          <span className="service-list-meta">
                            <span>{categoryLabel(service.category)}</span>
                            {service.audience !== 'public' && (
                              <span className="status-badge status-badge-audience">
                                {
                                  common.serviceAudienceLabels[
                                    service.audience
                                  ]
                                }
                              </span>
                            )}
                            {isUnverified && (
                              <span className="status-badge status-badge-unverified">
                                {notYetVerified}
                              </span>
                            )}
                          </span>
                          {serviceSummary(service) && (
                            <span className="service-list-summary">
                              {serviceSummary(service)}
                            </span>
                          )}
                        </span>
                        <ArrowRight aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
