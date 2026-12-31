import TrustPage from '../../components/TrustPage';
import { Link } from '../../components/RouteTransition';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

const PHONE_FEEDBACK = '09988682549';
const PHONE_COMPLAINTS = ['09988682549', '09171063466'] as const;
const EMAIL = 'ubay@ubay-bohol.gov.ph';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'feedback');
}

export default function FeedbackRoute() {
  const { messages, to } = useI18n();
  const page = messages.feedbackPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.noticeTitle,
          content: (
            <>
              <p>{page.noticeBody}</p>
              <p>
                <Link className="text-link" to={to('/corrections')}>
                  {page.correctionsLink}
                </Link>
              </p>
            </>
          ),
        },
        {
          title: page.feedbackTitle,
          content: (
            <>
              <h3>{page.feedbackHowTitle}</h3>
              <p>{page.feedbackHow}</p>
              <h3>{page.feedbackProcessingTitle}</h3>
              <ol>
                {page.feedbackProcessing.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
              <h3>{page.feedbackContactLabel}</h3>
              <dl className="service-contact-list">
                <dt>{messages.serviceDetail.phone}</dt>
                <dd>
                  <a href={`tel:${PHONE_FEEDBACK}`}>{PHONE_FEEDBACK}</a>
                </dd>
                <dt>{messages.serviceDetail.email}</dt>
                <dd>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </dd>
              </dl>
            </>
          ),
        },
        {
          title: page.complaintsTitle,
          content: (
            <>
              <h3>{page.complaintHowTitle}</h3>
              <p>{page.complaintHow}</p>
              <ul>
                {page.complaintInfo.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h3>{page.complaintProcessingTitle}</h3>
              <ol>
                {page.complaintProcessing.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
              <h3>{page.complaintContactLabel}</h3>
              <dl className="service-contact-list">
                <dt>{messages.serviceDetail.phone}</dt>
                <dd>
                  {PHONE_COMPLAINTS.map((phone, index) => (
                    <span key={phone}>
                      {index > 0 && ' · '}
                      <a href={`tel:${phone}`}>{phone}</a>
                    </span>
                  ))}
                </dd>
                <dt>{messages.serviceDetail.email}</dt>
                <dd>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </dd>
              </dl>
            </>
          ),
        },
        {
          title: page.externalChannelsTitle,
          content: (
            <>
              <dl className="service-contact-list">
                <dt>{page.artaLabel}</dt>
                <dd>
                  <a href={`mailto:${page.artaEmail}`}>{page.artaEmail}</a>
                  {' · '}
                  <a href={`tel:${page.artaPhone.replaceAll('-', '')}`}>
                    {page.artaPhone}
                  </a>
                </dd>
                <dt>{page.pccLabel}</dt>
                <dd>
                  <a href={`tel:${page.pccPhone}`}>{page.pccPhone}</a>
                </dd>
                <dt>{page.ccbLabel}</dt>
                <dd>
                  <a
                    href={`tel:${page.ccbPhone.replace(/[^\d]/g, '')}`}
                  >
                    {page.ccbPhone}
                  </a>
                </dd>
              </dl>
              <p>{page.contactNote}</p>
              <p>
                <strong>{page.sourceNote}</strong>
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
