import { loadEmergencyContactEntries } from '../data/browserLoaders';

export default function EmergencyStrip() {
  const contacts = loadEmergencyContactEntries();

  return (
    <aside className="emergency-strip" aria-label="Emergency information">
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
