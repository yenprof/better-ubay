import { ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { loadPublishedServices } from '../../data/browserLoaders';

export function meta() {
  return [
    { title: 'Services | Better Ubay' },
    {
      name: 'description',
      content:
        'Explore citizen service categories and public transaction information in Ubay, Bohol.',
    },
  ];
}

export default function ServicesRoute() {
  const [searchParams, setSearchParams] = useSearchParams();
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

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">Citizen services</p>
        <h1>Local services and everyday transactions</h1>
        <p>
          Reviewed public guidance for municipal services and civic
          transactions.
        </p>
      </div>

      {services.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>No verified service guides yet</h2>
          <p>
            Better Ubay has not published a verified service record. Check
            official municipal channels or add a source-backed record.
          </p>
          <Link className="text-link" to="/corrections">
            Report missing or outdated information <ArrowRight aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div className="service-category-filters" aria-label="Service categories">
            {categories.map(category => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => selectCategory(category)}
              >
                {category === 'all' ? 'All services' : category}
              </button>
            ))}
          </div>

          {visibleServices.length === 0 ? (
            <div className="directory-empty" role="status">
              <h2>No services in this category</h2>
              <p>Select another category or view all services.</p>
            </div>
          ) : (
            <div className="directory-grid">
              {visibleServices.map(service => (
                <Link
                  key={service.id}
                  className="directory-card"
                  to={`/services/${service.id}`}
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
