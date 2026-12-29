import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Landmark,
  Search,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { Form, Link } from '../components/RouteTransition';
import EmergencyStrip from '../components/EmergencyStrip';
import UbayMark from '../components/UbayMark';
import { loadPublishedServices } from '../data/browser/services';
import { useI18n } from '../i18n/useI18n';

const CivicMap = lazy(() => import('../components/CivicMap'));

export default function Home() {
  const { messages, to } = useI18n();
  const searchId = useId();
  const taskHeadingId = useId();
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const mapSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = mapSectionRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timeoutId = window.setTimeout(() => setShouldLoadMap(true), 0);
      return () => window.clearTimeout(timeoutId);
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          setShouldLoadMap(true);
        }
      },
      { rootMargin: '0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const popularServices = loadPublishedServices()
    .sort((first, second) => first.title.localeCompare(second.title))
    .slice(0, 4);

  const publicAreas = [
    {
      title: messages.home.publicInformation.governmentTitle,
      text: messages.home.publicInformation.governmentText,
      icon: Landmark,
      to: to('/government'),
    },
    {
      title: messages.home.publicInformation.transparencyTitle,
      text: messages.home.publicInformation.transparencyText,
      icon: Scale,
      to: to('/transparency'),
    },
    {
      title: messages.home.publicInformation.noticesTitle,
      text: messages.home.publicInformation.noticesText,
      icon: Building2,
      to: to('/news'),
    },
  ];

  return (
    <>
      <section className="hero">
        <figure className="hero-photo">
          <picture>
            <source
              media="(max-width: 700px)"
              srcSet="/images/municipal-hall-phone.webp"
              type="image/webp"
            />
            <img
              src="/images/municipal-hall-desktop.webp"
              alt=""
              width="1600"
              height="400"
              fetchPriority="high"
            />
          </picture>
          <figcaption>Photo: Municipality of Ubay</figcaption>
        </figure>

        <div className="hero-inner">
          <div className="hero-main">
            <div className="hero-heading-row">
              <div>
                <p className="hero-location">{messages.common.ubayLocation}</p>
                <h1>{messages.home.hero.title}</h1>
              </div>
              <div className="hero-mark" aria-hidden="true">
                <UbayMark />
              </div>
            </div>
            <p className="hero-description">
              {messages.home.hero.description}
            </p>
            <Form
              className="home-search"
              action={to('/search')}
              method="get"
              role="search"
            >
              <label htmlFor={searchId}>{messages.searchPage.formLabel}</label>
              <div className="home-search-control">
                <input
                  id={searchId}
                  type="search"
                  name="q"
                  placeholder={messages.searchPage.placeholder}
                  autoComplete="off"
                />
                <button type="submit">
                  <Search aria-hidden />
                  <span>{messages.searchPage.kicker}</span>
                </button>
              </div>
            </Form>

            <section
              className="hero-services"
              aria-labelledby={taskHeadingId}
            >
              <div className="hero-services-heading">
                <p className="section-kicker">
                  {messages.home.services.kicker}
                </p>
                <h2 id={taskHeadingId}>{messages.home.services.title}</h2>
              </div>
              {popularServices.length > 0 ? (
                <div className="hero-popular-links">
                  {popularServices.map(service => (
                    <Link
                      key={service.id}
                      className="hero-popular-link"
                      to={to(`/services/${service.id}`)}
                    >
                      <span>{service.title}</span>
                      <ArrowRight aria-hidden />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="hero-services-empty">
                  <span>{messages.servicesPage.emptyTitle}</span>
                  <Link to={to('/services')}>
                    {messages.home.services.viewAll}
                    <ArrowRight aria-hidden />
                  </Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </section>

      <EmergencyStrip />

      <section
        className="home-fact-strip"
        aria-label={messages.home.publicInformation.kicker}
      >
        <div className="home-fact-strip-inner">
          <span>{messages.home.publicInformation.kicker}</span>
          <strong>{messages.common.notYetVerified}</strong>
        </div>
      </section>

      <div className="home-more-actions page-section">
        <Link className="button button-primary" to={to('/services')}>
          {messages.home.hero.primaryAction}
          <ArrowRight aria-hidden />
        </Link>
        <Link className="button button-secondary" to={to('/government')}>
          {messages.home.hero.secondaryAction}
        </Link>
      </div>

      <div ref={mapSectionRef}>
        {shouldLoadMap ? (
          <Suspense
            fallback={
              <div className="map-loading" role="status">
                {messages.map.loading}
              </div>
            }
          >
            <CivicMap />
          </Suspense>
        ) : (
          <div className="map-loading" role="status">
            {messages.map.loading}
          </div>
        )}
      </div>

      <section className="notice-section">
        <div className="notice-inner">
          <div className="notice-icon">
            <ShieldAlert aria-hidden />
          </div>
          <div>
            <p className="section-kicker">
              {messages.home.beforeTransaction.kicker}
            </p>
            <h2>{messages.home.beforeTransaction.title}</h2>
          </div>
          <p>{messages.home.beforeTransaction.description}</p>
          <Link className="button button-light" to={to('/government')}>
            {messages.home.beforeTransaction.action}
          </Link>
        </div>
      </section>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">
              {messages.home.publicInformation.kicker}
            </p>
            <h2>{messages.home.publicInformation.title}</h2>
          </div>
        </div>

        <div className="public-grid">
          {publicAreas.map(area => {
            const Icon = area.icon;
            return (
              <Link key={area.title} className="public-card" to={area.to}>
                <Icon aria-hidden />
                <h3>{area.title}</h3>
                <p>{area.text}</p>
                <span>
                  {messages.home.publicInformation.explore}{' '}
                  <ArrowRight aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
