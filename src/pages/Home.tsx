import { lazy, Suspense, useSyncExternalStore } from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  HeartPulse,
  Landmark,
  Scale,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';

const CivicMap = lazy(() => import('../components/CivicMap'));
const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const popularServices = [
  { title: 'Health services', icon: HeartPulse, to: '/services' },
  { title: 'Business permits', icon: BriefcaseBusiness, to: '/services' },
  { title: 'Social assistance', icon: Users, to: '/services' },
  { title: 'Waste and sanitation', icon: Trash2, to: '/services' },
];

const publicAreas = [
  {
    title: 'Government',
    text: 'Officials, offices, mandates, and public contact information.',
    icon: Landmark,
    to: '/government',
  },
  {
    title: 'Transparency',
    text: 'Budgets, procurement, financial reports, and public records.',
    icon: Scale,
    to: '/transparency',
  },
  {
    title: 'Local notices',
    text: 'Verified announcements and municipal updates from public sources.',
    icon: Building2,
    to: '/news',
  },
];

export default function Home() {
  const canRenderMap = useSyncExternalStore(
    subscribeToClient,
    getClientSnapshot,
    getServerSnapshot
  );

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-location">Ubay · Bohol · Philippines</p>
            <h1>Local information for everyday Ubay.</h1>
            <p className="hero-description">
              Find municipal services, government information, public notices,
              and accountable records in one community-built portal.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/services">
                Find a service
                <ArrowRight aria-hidden />
              </Link>
              <Link className="button button-secondary" to="/government">
                Explore government
              </Link>
            </div>
          </div>

          <div className="hero-mark" aria-label="Better Ubay civic emblem">
            <img src="/better-ubay-mark.svg" alt="Better Ubay" />
          </div>
        </div>
      </section>

      {canRenderMap ? (
        <Suspense
          fallback={
            <div className="map-loading">Loading Ubay information…</div>
          }
        >
          <CivicMap />
        </Suspense>
      ) : (
        <div className="map-loading">Loading Ubay information…</div>
      )}

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Citizen services</p>
            <h2>What do you need to do?</h2>
          </div>
          <Link className="text-link" to="/services">
            View all services <ArrowRight aria-hidden />
          </Link>
        </div>

        <div className="service-grid">
          {popularServices.map(service => {
            const Icon = service.icon;
            return (
              <Link key={service.title} className="service-card" to={service.to}>
                <Icon aria-hidden />
                <span>{service.title}</span>
                <ArrowRight aria-hidden />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="notice-section">
        <div className="notice-inner">
          <div className="notice-icon">
            <ShieldAlert aria-hidden />
          </div>
          <div>
            <p className="section-kicker">Before a transaction</p>
            <h2>Verify requirements and office contacts</h2>
          </div>
          <p>
            Requirements can change. Confirm fees, schedules, and official
            instructions with the responsible municipal office.
          </p>
          <Link className="button button-light" to="/government">
            Find an office
          </Link>
        </div>
      </section>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Public information</p>
            <h2>Know how Ubay is governed</h2>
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
                  Explore <ArrowRight aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
