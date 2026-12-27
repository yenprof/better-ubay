import { loadEmergencyContactEntries } from '../data/browserLoaders';
import { useI18n } from '../i18n/useI18n';

export default function EmergencyStrip() {
  const contacts = loadEmergencyContactEntries();
  const { messages } = useI18n();

  return (
    <aside
      className="emergency-strip"
      aria-label={messages.emergencyStrip.ariaLabel}
    >
      <div className="emergency-track">
        {contacts.map(contact => (
          <a
            key={contact.id}
            href={`tel:${contact.phone}`}
            className="emergency-item"
          >
            <span>{contact.name}</span>
            <strong>{contact.phone}</strong>
          </a>
        ))}
        <div className="emergency-clone" aria-hidden="true">
          {contacts.map(contact => (
            <span key={`clone-${contact.id}`} className="emergency-item">
              <span>{contact.name}</span>
              <strong>{contact.phone}</strong>
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
