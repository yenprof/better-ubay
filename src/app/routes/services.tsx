import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import ServiceDirectoryList from '../../components/ServiceDirectoryList';
import { loadListedOffices } from '../../data/browser/offices';
import { loadListedServices } from '../../data/browser/services';
import { formatMessage } from '../../i18n/locale';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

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
  const page = messages.servicesPage;

  const services = loadListedServices();
  const offices = loadListedOffices();
  const officeNames = new Map(offices.map(office => [office.id, office.name]));

  const requestedCategory = searchParams.get('category') ?? 'all';
  const query = searchParams.get('q') ?? '';
  const normalizedQuery = query.trim().toLowerCase();

  const categories = [
    'all',
    ...Array.from(new Set(services.map(service => service.category))).sort(),
  ];
  const selectedCategory = categories.includes(requestedCategory)
    ? requestedCategory
    : 'all';

  const visibleServices = services.filter(service => {
    if (selectedCategory !== 'all' && service.category !== selectedCategory) {
      return false;
    }
    if (normalizedQuery === '') return true;
    const officeName = officeNames.get(service.officeId) ?? '';
    const searchable = [
      service.title,
      service.summary ?? '',
      service.category,
      officeName,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  const updateParams = (nextCategory: string, nextQuery: string) => {
    const nextParams = new URLSearchParams();
    if (nextCategory !== 'all') {
      nextParams.set('category', nextCategory);
    }
    if (nextQuery.trim() !== '') {
      nextParams.set('q', nextQuery);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory !== 'all' || normalizedQuery !== '';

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
          <div className="service-controls">
            <div className="service-search-field">
              <label htmlFor="service-search-input">{page.searchLabel}</label>
              <div className="service-search-box">
                <Search aria-hidden />
                <input
                  id="service-search-input"
                  type="search"
                  value={query}
                  placeholder={page.searchPlaceholder}
                  onChange={event =>
                    updateParams(selectedCategory, event.target.value)
                  }
                />
              </div>
            </div>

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
                  onClick={() => updateParams(category, query)}
                >
                  {category === 'all' ? page.allServices : category}
                </button>
              ))}
            </div>
          </div>

          <div className="service-results-bar">
            <p className="service-results-count" role="status">
              {formatMessage(
                visibleServices.length === 1
                  ? page.resultSingular
                  : page.resultPlural,
                { count: visibleServices.length }
              )}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="service-clear-filters"
                onClick={() => setSearchParams({}, { replace: true })}
              >
                <RotateCcw aria-hidden /> {page.clearFilters}
              </button>
            )}
          </div>

          {visibleServices.length === 0 ? (
            <div className="directory-empty" role="status">
              <h2>
                {normalizedQuery !== ''
                  ? page.emptySearchTitle
                  : page.emptyCategoryTitle}
              </h2>
              <p>
                {normalizedQuery !== ''
                  ? page.emptySearchDescription
                  : page.emptyCategoryDescription}
              </p>
            </div>
          ) : (
            <ServiceDirectoryList
              services={visibleServices}
              officeNames={officeNames}
            />
          )}
        </>
      )}
    </section>
  );
}
