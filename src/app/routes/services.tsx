import { ArrowRight } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import ServiceDirectoryList from '../../components/ServiceDirectoryList';
import { loadPublishedServices } from '../../data/browser/services';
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
    <section className="directory-page services-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      {services.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>{page.emptyTitle}</h2>
          <Link
            className="text-link directory-empty-action"
            to={to('/corrections')}
          >
            {page.action} <ArrowRight aria-hidden />
          </Link>
          <p>{page.emptyDescription}</p>
        </div>
      ) : (
        <>
          <div
            className="service-category-filters"
            role="group"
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
            <ServiceDirectoryList services={visibleServices} />
          )}
        </>
      )}
    </section>
  );
}
