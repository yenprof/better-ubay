import TrustPage from '../../components/TrustPage';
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
  const { messages } = useI18n();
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
          content: <p>{page.submissionStatusBody}</p>,
        },
        {
          title: page.emergencyConcernsTitle,
          content: <p>{page.emergencyConcernsBody}</p>,
        },
      ]}
    />
  );
}
