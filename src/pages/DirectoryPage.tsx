import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

type PageKind = 'government' | 'news' | 'transparency' | 'about';

const pageContent: Record<
  PageKind,
  { kicker: string; title: string; description: string; items: string[] }
> = {
  government: {
    kicker: 'Government',
    title: 'Municipal offices and public officials',
    description:
      'Find offices, responsibilities, public contacts, and official municipal information.',
    items: [
      'Municipal executive',
      'Sangguniang Bayan',
      'MDRRMO',
      'Municipal health office',
      'Social welfare office',
      'Office directory',
    ],
  },
  news: {
    kicker: 'Local notices',
    title: 'Public announcements',
    description:
      'This page is ready for verified municipal advisories, local notices, and sourced updates.',
    items: [
      'Weather and disaster advisories',
      'Municipal announcements',
      'Public schedules',
      'Community programs',
    ],
  },
  transparency: {
    kicker: 'Transparency',
    title: 'Public records and accountability',
    description:
      'A dedicated place for budgets, procurement, audit reports, ordinances, resolutions, and source documents.',
    items: [
      'Annual budgets',
      'Procurement notices',
      'Audited financial reports',
      'Ordinances and resolutions',
      'Public financial summary',
    ],
  },
  about: {
    kicker: 'About Better Ubay',
    title: 'A community-built public information portal',
    description:
      'Better Ubay is an unofficial, independent community portal. It does not replace municipal offices or official government channels.',
    items: [
      'Independent public information',
      'Links to official sources',
      'Corrections and source feedback',
      'Open and accessible civic design',
    ],
  },
};

export default function DirectoryPage({ kind }: { kind: PageKind }) {
  const content = pageContent[kind];

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{content.kicker}</p>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </div>

      <div className="directory-grid">
        {content.items.map(item => (
          <Link key={item} className="directory-card" to="/government">
            <div>
              <h2>{item}</h2>
              <span>View information</span>
            </div>
            <ArrowRight aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  );
}
