import TrustPage from '../../components/TrustPage';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'privacy');
}

export default function PrivacyRoute() {
  const { messages } = useI18n();
  const page = messages.privacyPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.analyticsTitle,
          content: <p>{page.analyticsBody}</p>,
        },
        {
          title: page.mapWeatherTitle,
          content: <p>{page.mapWeatherBody}</p>,
        },
        {
          title: page.personalInformationTitle,
          content: <p>{page.personalInformationBody}</p>,
        },
      ]}
    />
  );
}
