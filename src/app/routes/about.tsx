import TrustPage from '../../components/TrustPage';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'about');
}

export default function AboutRoute() {
  const { messages } = useI18n();
  const page = messages.aboutPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.purposeTitle,
          content: <p>{page.purposeBody}</p>,
        },
        {
          title: page.independenceTitle,
          content: <p>{page.independenceBody}</p>,
        },
        {
          title: page.beforeActingTitle,
          content: <p>{page.beforeActingBody}</p>,
        },
      ]}
    />
  );
}
