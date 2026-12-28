import { ArrowRight } from 'lucide-react';
import { Link } from './RouteTransition';
import type { Service } from '../domain/schemas';
import { useI18n } from '../i18n/useI18n';

export default function ServiceDirectoryList({
  services,
}: {
  services: Service[];
}) {
  const { to } = useI18n();

  return (
    <ul className="service-list">
      {services.map(service => (
        <li className="service-list-item" key={service.id}>
          <Link
            className="service-list-link"
            to={to(`/services/${service.id}`)}
          >
            <span className="service-list-copy">
              <strong>{service.title}</strong>
              <span className="service-list-category">{service.category}</span>
            </span>
            <ArrowRight aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
