import { ArrowRight } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import { loadPublishedServices } from '../../data/browserLoaders';
import { useI18n } from '../../i18n/useI18n';
import { buildPageMeta } from '../../i18n/seo';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'services');
}

export default function ServicesRoute() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { messages, to } = useI18n();
  const selectedCategory = searchParams.get('category') ?? 'all';
  const services = loadPublishedServices();
  const categories = [
    'all',
    ...Array.from(new Set(services.map(service => service.category))).sort(),
  ];
  const visibleServices =
    selectedCategory === 'all'
      ? services
      : services.filter(service => service.category === selectedCategory);

  const selectCategory = (category: string) => {
    setSearchParams(category === 'all' ? {} : { category });
  };

  const page = messages.servicesPage;

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      {services.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>{page.emptyTitle}</h2>
          <p>{page.emptyDescription}</p>
          <Link className="text-link" to={to('/corrections')}>
            {page.action} <ArrowRight aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div
            className="service-category-filters"
            aria-label={page.filtersAriaLabel}
          >
            {categories.map(category => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => selectCategory(category)}
              >
                {category === 'all' ? page.allServices : category}
              </button>
            ))}
          </div>

          {visibleServices.length === 0 ? (
            <div className="directory-empty" role="status">
              <h2>{page.emptyCategoryTitle}</h2>
              <p>{page.emptyCategoryDescription}</p>
            </div>
          ) : (
            <div className="directory-grid">
              {visibleServices.map(service => (
                <Link
                  key={service.id}
                  className="directory-card"
                  to={to(`/services/${service.id}`)}
                >
                  <div>
                    <h2>{service.title}</h2>
                    <span>{service.category}</span>
                  </div>
                  <ArrowRight aria-hidden />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
