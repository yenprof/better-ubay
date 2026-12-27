import { emergencyContactReviewCandidates } from '../data/emergencyContactReviewCandidates';
import { useI18n } from '../i18n/useI18n';

export default function EmergencyContactReviewPreview() {
  const { messages } = useI18n();

  if (!import.meta.env.DEV) return null;

  const page = messages.emergencyPage;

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
        {emergencyContactReviewCandidates.map(candidate => (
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
