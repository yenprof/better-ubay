import { ArrowRight } from 'lucide-react';
import { Link } from '../components/RouteTransition';
import { useI18n } from '../i18n/useI18n';

type PageKind = 'government' | 'news' | 'transparency' | 'about';

export default function DirectoryPage({ kind }: { kind: PageKind }) {
  const { messages, to } = useI18n();
  const content = messages.directory[kind];

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{content.kicker}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </div>

      <div className="directory-grid">
        {content.items.map(item => (
          <Link
            key={item}
            className="directory-card"
            to={to('/government')}
          >
            <div>
              <h2>{item}</h2>
              <span>{messages.common.viewInformation}</span>
            </div>
            <ArrowRight aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  );
}
