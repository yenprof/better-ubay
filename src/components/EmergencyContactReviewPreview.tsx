import { emergencyContactReviewCandidates } from '../data/emergencyContactReviewCandidates';
import { useI18n } from '../i18n/useI18n';

export default function EmergencyContactReviewPreview() {
  const { messages } = useI18n();

  if (!import.meta.env.DEV) return null;

  const page = messages.emergencyPage;
  const publishedAgencies = new Set([
    'MDRRMO Ubay',
    'PNP Ubay Municipal Police Station',
    'Ubay Fire Station (BFP)',
    'TaRSIER 117 — Ubay',
    'Philippine Coast Guard — Ubay',
    'BOHECO II',
    'UWASCO',
    'PPA Ubay',
    'RHU 1 — Fatima',
    'RHU 2 — San Pascual',
  ]);
  const remainingCandidates = emergencyContactReviewCandidates.filter(
    candidate => !publishedAgencies.has(candidate.agency)
  );

  return (
    <section
      className="emergency-review-preview"
      aria-labelledby="emergency-review-title"
    >
      <p className="section-kicker">{page.reviewPreviewKicker}</p>
      <h2 id="emergency-review-title">{page.reviewPreviewTitle}</h2>
      <p className="emergency-review-warning" role="note">
        {page.reviewPreviewNotice}
      </p>
      <div className="emergency-review-grid" lang="en">
        {remainingCandidates.map(candidate => (
          <article className="emergency-review-item" key={candidate.agency}>
            <h3>{candidate.agency}</h3>
            <p className="emergency-review-status">{page.reviewPending}</p>
            <ul>
              {candidate.numbers.map(number => (
                <li key={`${candidate.agency}-${number.number}`}>
                  <strong>{number.number}</strong>
                  <p>
                    {number.sourceUrl ? (
                      <a
                        className="text-link"
                        href={number.sourceUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {number.sourceLabel}
                      </a>
                    ) : (
                      <>
                        {number.sourceLabel} ({page.reviewSourceLinkMissing})
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
            <p className="emergency-review-note">{candidate.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
