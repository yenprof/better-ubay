import { useI18n } from '../i18n/useI18n';

export default function DirectoryPage() {
  const { messages } = useI18n();
  const content = messages.directory.news;

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{content.kicker}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </div>

      <ul className="notice-topic-list" aria-label={content.title}>
        {content.items.map(item => (
          <li key={item}>
            <h2>{item}</h2>
          </li>
        ))}
      </ul>
    </section>
  );
}
