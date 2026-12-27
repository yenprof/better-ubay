import { lazy, Suspense, useId, useSyncExternalStore } from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  HeartPulse,
  Landmark,
  Search,
  Scale,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import EmergencyStrip from '../components/EmergencyStrip';
import { useI18n } from '../i18n/useI18n';

const CivicMap = lazy(() => import('../components/CivicMap'));
const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Home() {
  const { messages, to } = useI18n();
  const searchId = useId();
  const taskHeadingId = useId();
  const canRenderMap = useSyncExternalStore(
    subscribeToClient,
    getClientSnapshot,
    getServerSnapshot
  );

  const popularServices = [
    { title: messages.home.services.health, icon: HeartPulse },
    { title: messages.home.services.permits, icon: BriefcaseBusiness },
    { title: messages.home.services.assistance, icon: Users },
    { title: messages.home.services.sanitation, icon: Trash2 },
  ];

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
        <div className="hero-inner">
          <div className="hero-main">
            <div className="hero-heading-row">
              <div>
                <p className="hero-location">{messages.common.ubayLocation}</p>
                <h1>{messages.home.hero.title}</h1>
              </div>
              <div className="hero-mark" aria-hidden="true">
                <img src="/better-ubay-mark.svg" alt="" />
              </div>
            </div>
            <p className="hero-description">
              {messages.home.hero.description}
            </p>
            <form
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
            </form>
          </div>

          <section className="hero-tasks" aria-labelledby={taskHeadingId}>
            <div className="hero-task-heading">
              <div>
                <p className="section-kicker">
                  {messages.home.services.kicker}
                </p>
                <h2 id={taskHeadingId}>{messages.home.services.title}</h2>
              </div>
              <Link className="text-link" to={to('/services')}>
                {messages.home.services.viewAll}
                <ArrowRight aria-hidden />
              </Link>
            </div>

            <div className="hero-task-list">
              {popularServices.map(service => {
                const Icon = service.icon;
                return (
                  <Link
                    key={service.title}
                    className="hero-task"
                    to={to('/services')}
                  >
                    <Icon aria-hidden />
                    <span>{service.title}</span>
                    <ArrowRight aria-hidden />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <EmergencyStrip />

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

      {canRenderMap ? (
        <Suspense
          fallback={<div className="map-loading">{messages.map.loading}</div>}
        >
          <CivicMap />
        </Suspense>
      ) : (
        <div className="map-loading">{messages.map.loading}</div>
      )}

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
