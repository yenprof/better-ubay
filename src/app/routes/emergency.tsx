import { Phone } from 'lucide-react';
import { Link } from 'react-router';
import { loadEmergencyContactEntries } from '../../data/browserLoaders';

function formatReviewDate(value: string) {
  return new Date(value).toLocaleDateString('en-PH');
}

export function meta() {
  return [
    { title: 'Emergency Contacts | Better Ubay' },
    {
      name: 'description',
      content:
        'National emergency hotline information and verified local emergency-contact status for Ubay, Bohol.',
    },
  ];
}

export default function EmergencyRoute() {
  const contacts = loadEmergencyContactEntries();
  const hasLocalContacts = contacts.some(contact => !contact.national);

  return (
    <article className="directory-page emergency-page">
      <div className="directory-heading">
        <p className="section-kicker">Emergency information</p>
        <h1>Get help quickly</h1>
        <p>
          Tap a phone number to call. Better Ubay does not publish an unverified
          local emergency number.
        </p>
      </div>

      <div className="emergency-contact-grid">
        {contacts.map(contact => (
          <section className="emergency-contact-card" key={contact.id}>
            <Phone aria-hidden />
            <h2>{contact.name}</h2>
            <p>{contact.scope}</p>
            <a href={`tel:${contact.phone}`} className="emergency-call-link">
              Call {contact.phone}
            </a>
            <small>
              {contact.national ? 'National hotline' : 'Verified local contact'}
              {' · Verification status: '}
              {contact.verification.replaceAll('-', ' ')}
              {contact.lastReviewed &&
                ` · Last reviewed: ${formatReviewDate(contact.lastReviewed)}`}
            </small>
          </section>
        ))}
      </div>

      {!hasLocalContacts && (
        <section className="emergency-unverified" role="status">
          <h2>Local verified numbers</h2>
          <p>
            Not yet verified. Better Ubay has no source-backed Ubay MDRRMO,
            municipal police, fire, hospital, or rescue number in the current
            content.
          </p>
          <Link className="text-link" to="/corrections">
            Report a source-backed emergency contact
          </Link>
        </section>
      )}
    </article>
  );
}
