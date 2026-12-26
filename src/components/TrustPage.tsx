import type { ReactNode } from 'react';

export interface TrustSection {
  title: string;
  content: ReactNode;
}

export default function TrustPage({
  kicker,
  title,
  description,
  sections,
}: {
  kicker: string;
  title: string;
  description: string;
  sections: TrustSection[];
}) {
  return (
    <section className="directory-page trust-page">
      <div className="directory-heading">
        <p className="section-kicker">{kicker}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="trust-sections">
        {sections.map(section => (
          <section key={section.title} className="trust-section">
            <h2>{section.title}</h2>
            <div>{section.content}</div>
          </section>
        ))}
      </div>
    </section>
  );
}
