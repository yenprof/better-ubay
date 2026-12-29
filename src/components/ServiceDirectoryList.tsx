import { ArrowRight } from 'lucide-react';
import { Link } from './RouteTransition';
import type { Service } from '../domain/schemas';
import { useI18n } from '../i18n/useI18n';

export default function ServiceDirectoryList({
  services,
  officeNames,
}: {
  services: Service[];
  officeNames?: Map<string, string>;
}) {
  const { messages, to } = useI18n();
  const notYetVerified = messages.common.notYetVerified;

  return (
    <ul className="service-list">
      {services.map(service => {
        const officeName = officeNames?.get(service.officeId) ?? service.category;
        const isUnverified =
          service.status === 'draft' || service.verification === 'unverified';

        return (
          <li className="service-list-item" key={service.id}>
            <Link
              className="service-list-link"
              to={to(`/services/${service.id}`)}
            >
              <span className="service-list-copy">
                <strong className="service-list-title">{service.title}</strong>
                <span className="service-list-meta">
                  <span>{officeName}</span>
                  {isUnverified && (
                    <span className="status-badge status-badge-unverified">
                      {notYetVerified}
                    </span>
                  )}
                </span>
                {service.summary && (
                  <span className="service-list-summary">{service.summary}</span>
                )}
              </span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
