import { Phone } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { loadEmergencyContactEntries } from '../../data/browserLoaders';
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
            <Phone aria-hidden />
            <h2>{contact.name}</h2>
            <p>{contact.scope}</p>
            <a href={`tel:${contact.phone}`} className="emergency-call-link">
              {formatMessage(page.call, { phone: contact.phone })}
            </a>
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
