import { ArrowRight } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { loadPublishedBarangays } from '../../data/browserLoaders';
import { formatMessage } from '../../i18n/locale';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'barangays');
}

export default function BarangaysRoute() {
  const { messages, to } = useI18n();
  const page = messages.barangaysPage;
  const barangays = loadPublishedBarangays();

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      {barangays.length === 0 ? (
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
        <div className="directory-grid">
          {barangays.map(barangay => (
            <Link
              key={barangay.id}
              className="directory-card"
              to={to(`/barangays/${barangay.id}`)}
            >
              <div>
                <h2>{barangay.name}</h2>
                <span>
                  {formatMessage(page.cardMeta, {
                    psgcCode: barangay.psgcCode,
                    municipality: barangay.municipality,
                  })}
                </span>
              </div>
              <ArrowRight aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
