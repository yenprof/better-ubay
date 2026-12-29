import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { loadPublishedBarangays } from '../../data/browser/barangays';
import { loadPublishedOfficials } from '../../data/browser/officials';
import { mapPunongBarangays } from '../../data/officials';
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
  const notYetVerified = messages.common.notYetVerified;
  const barangays = loadPublishedBarangays();
  const captainsByBarangayId = mapPunongBarangays(loadPublishedOfficials());
  const midpoint = Math.ceil(barangays.length / 2);
  const columns = [
    barangays.slice(0, midpoint),
    barangays.slice(midpoint),
  ].filter(column => column.length > 0);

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
        <div className="barangay-directory">
          {columns.map((column, columnIndex) => (
            <div className="barangay-column" key={`barangay-column-${columnIndex}`}>
              {column.map(barangay => {
                const captain = captainsByBarangayId.get(barangay.id) ?? null;
                const phone = captain?.phone ?? null;

                return (
                  <details className="barangay-card" key={barangay.id}>
                    <summary className="barangay-summary">
                      <h2>{barangay.name}</h2>
                      <span className="barangay-summary-meta">
                        {formatMessage(page.cardMeta, {
                          psgcCode: barangay.psgcCode,
                          municipality: barangay.municipality,
                        })}
                      </span>
                      <ChevronDown aria-hidden />
                    </summary>
                    <div className="barangay-panel">
                      <dl>
                        <dt>{page.captainLabel}</dt>
                        <dd>
                          <span className="barangay-official-name">
                            {captain ? captain.name : notYetVerified}
                          </span>
                          {phone ? (
                            <a
                              className="barangay-phone"
                              href={`tel:${phone.replaceAll(' ', '')}`}
                            >
                              {page.phoneLabel}: {phone}
                            </a>
                          ) : (
                            <span className="barangay-phone barangay-phone-missing">
                              {page.phoneLabel}: {notYetVerified}
                            </span>
                          )}
                        </dd>
                        <dt>{page.termLabel}</dt>
                        <dd>{captain?.termText ?? notYetVerified}</dd>
                      </dl>
                      <Link
                        className="text-link"
                        to={to(`/barangays/${barangay.id}`)}
                        aria-label={`${page.viewDetails}: ${barangay.name}`}
                      >
                        {page.viewDetails} <ArrowRight aria-hidden />
                      </Link>
                    </div>
                  </details>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
