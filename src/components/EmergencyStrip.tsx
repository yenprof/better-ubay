import { loadEmergencyContactEntries } from '../data/browser/emergency';
import { useI18n } from '../i18n/useI18n';

export default function EmergencyStrip() {
  const contacts = loadEmergencyContactEntries();
  const { messages } = useI18n();
  const priorityIds = [
    '911',
    'mdrrmo-ubay',
    'pnp-ubay',
    'fire-station-ubay',
    'tarsier-117-ubay',
    'coast-guard-ubay',
  ];
  const priorityContacts = priorityIds
    .map(id =>
      id === '911'
        ? contacts.find(contact => contact.national && contact.phone === '911')
        : contacts.find(contact => contact.id === id)
    )
    .filter((contact): contact is NonNullable<typeof contact> => Boolean(contact));
  const items = priorityContacts.flatMap(contact =>
    (contact.phones ?? [contact.phone]).map(phone => ({
      id: `${contact.id}-${phone}`,
      name: contact.name,
      phone,
    }))
  );

  return (
    <aside
      className="emergency-strip"
      aria-label={messages.emergencyStrip.ariaLabel}
      data-pagefind-ignore
    >
      <div className="emergency-track" aria-label={messages.emergencyStrip.ariaLabel}>
        {[...items, ...items].map((item, index) => (
          index < items.length ? (
            <a
              key={`${item.id}-${index}`}
              href={`tel:${item.phone}`}
              className="emergency-item"
            >
              <span>{item.name}</span>
              <strong>{item.phone}</strong>
            </a>
          ) : (
            <span
              key={`${item.id}-${index}`}
              className="emergency-item"
              aria-hidden="true"
            >
              <span>{item.name}</span>
              <strong>{item.phone}</strong>
            </span>
          )
        ))}
      </div>
    </aside>
  );
}
