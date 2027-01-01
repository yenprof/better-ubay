import { Mail } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import TrustPage from '../../components/TrustPage';
import { siteConfig } from '../../data/siteConfig';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'corrections');
}

export default function CorrectionsRoute() {
  const { messages, to } = useI18n();
  const page = messages.correctionsPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.beforeSubmittingTitle,
          content: <p>{page.beforeSubmittingBody}</p>,
        },
        {
          title: page.submissionStatusTitle,
          content: (
            <>
              <p>{page.submissionStatusBody}</p>
              <a
                className="text-link corrections-email"
                href={`mailto:${siteConfig.correctionsEmail}`}
                aria-label={`${page.correctionsEmailLabel}: ${siteConfig.correctionsEmail}`}
              >
                <Mail aria-hidden />
                {siteConfig.correctionsEmail}
              </a>
            </>
          ),
        },
        {
          title: page.emergencyConcernsTitle,
          content: (
            <p>
              {page.emergencyConcernsBody}{' '}
              <Link
                className="text-link corrections-emergency-link"
                to={to('/emergency')}
              >
                {page.emergencyConcernsLink}
              </Link>
            </p>
          ),
        },
      ]}
    />
  );
}
