import { Phone } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { loadEmergencyContactEntries } from '../../data/browser/emergency';
import EmergencyContactReviewPreview from '../../components/EmergencyContactReviewPreview';
import { dateLocale, formatMessage } from '../../i18n/locale';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'emergency');
}

export default function EmergencyRoute() {
  const { locale, messages, to } = useI18n();
  const page = messages.emergencyPage;
  const contacts = loadEmergencyContactEntries();
  const hasLocalContacts = contacts.some(contact => !contact.national);
  const iconById: Record<string, string> = {
    'mdrrmo-ubay': 'mdrrmo-usart.svg',
    'tarsier-117-ubay': 'tarsier-117.svg',
    'pnp-ubay': 'pnp-ubay.svg',
    'coast-guard-ubay': 'coast-guard-ubay.svg',
    'fire-station-ubay': 'fire-station-ubay.svg',
    'boheco-ii': 'boheco-ii.svg',
    'uwasco': 'uwasco.svg',
    'ppa-ubay': 'ppa-ubay.svg',
    'rhu-i-fatima': 'rhu-i-fatima.svg',
    'rhu-ii-san-pascual': 'rhu-ii-san-pascual.svg',
  };

  const formatReviewDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale(locale));

  return (
    <article className="directory-page emergency-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      <div className="emergency-contact-grid">
        {contacts.map(contact => (
          <section className="emergency-contact-card" key={contact.id}>
            {contact.national ? (
              contact.phone === '911' ? (
                <span className="emergency-national-icon" aria-hidden="true">
                  911
                </span>
              ) : (
                <span className="emergency-national-icon" aria-hidden="true">
                  <Phone size={28} strokeWidth={2.2} />
                </span>
              )
            ) : (
              <img
                className="emergency-agency-icon"
                src={`/emergency-icons/${iconById[contact.id] ?? 'tarsier-117.svg'}`}
                alt=""
                width="64"
                height="64"
              />
            )}
            <h2>{contact.name}</h2>
            <p>{contact.scope}</p>
            <div className="emergency-call-links">
              {(contact.phones ?? [contact.phone]).map(phone => (
                <a
                  key={phone}
                  href={`tel:${phone}`}
                  className="emergency-call-link"
                >
                  {formatMessage(page.call, { phone })}
                </a>
              ))}
            </div>
            {contact.sources.length > 0 && (
              <ul className="emergency-sources" aria-label={page.sourcesLabel}>
                {contact.sources.map(source => (
                  <li key={source.url}>
                    <a
                      className="text-link"
                      href={source.url}
                      lang="en"
                      rel="noreferrer"
                      target="_blank"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <small>
              {contact.national
                ? page.nationalHotline
                : page.verifiedLocalContact}
              {' · '}
              {page.verificationLabel}{' '}
              {contact.verification.replaceAll('-', ' ')}
              {contact.lastReviewed &&
                ` · ${page.lastReviewedLabel} ${formatReviewDate(
                  contact.lastReviewed
                )}`}
              {contact.humanReviewPending && ` · ${page.reviewPending}`}
            </small>
          </section>
        ))}
      </div>

      {!hasLocalContacts && (
        <section className="emergency-unverified" role="status">
          <p className="emergency-verification-status">
            {page.localVerificationStatus}
          </p>
          <h2>{page.localUnverifiedTitle}</h2>
          <p>{page.localUnverifiedDescription}</p>
          <Link className="text-link" to={to('/corrections')}>
            {page.localUnverifiedAction}
          </Link>
        </section>
      )}

      {import.meta.env.DEV && <EmergencyContactReviewPreview />}
    </article>
  );
}
