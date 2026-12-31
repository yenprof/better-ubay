import { ArrowRight, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import SearchBox from '../../components/SearchBox';
import ServiceDirectoryList from '../../components/ServiceDirectoryList';
import { loadListedOffices } from '../../data/browser/offices';
import { loadListedServices } from '../../data/browser/services';
import { searchServices } from '../../domain/search';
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
  const categoryLabels: Readonly<Record<string, string>> = page.categoryLabels;
  const categoryLabel = (category: string) =>
    categoryLabels[category] ?? category;

  const categoryServices = services.filter(
    service =>
      selectedCategory === 'all' || service.category === selectedCategory
  );
  const visibleServices =
    normalizedQuery === ''
      ? categoryServices
      : searchServices(categoryServices, { officeNames, categoryLabels }, query);
  const directoryOfficeNames =
    normalizedQuery === ''
      ? officeNames
      : new Map(
          Array.from(
            new Set(visibleServices.map(service => service.officeId))
          ).map(
            officeId =>
              [officeId, officeNames.get(officeId) ?? officeId] as const
          )
        );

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
            <SearchBox
              variant="directory"
              label={page.searchLabel}
              placeholder={page.searchPlaceholder}
              value={query}
              onValueChange={nextQuery =>
                updateParams(selectedCategory, nextQuery)
              }
              inputId="service-search-input"
            />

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
                  {category === 'all'
                    ? page.allServices
                    : categoryLabel(category)}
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
              officeNames={directoryOfficeNames}
              includeEmptyOffices={!hasActiveFilters}
            />
          )}
        </>
      )}
    </section>
  );
}
