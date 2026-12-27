import TrustPage from '../../components/TrustPage';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'accessibility');
}

export default function AccessibilityRoute() {
  const { messages } = useI18n();
  const page = messages.accessibilityPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.standardsTitle,
          content: <p>{page.standardsBody}</p>,
        },
        {
          title: page.keyboardTitle,
          content: <p>{page.keyboardBody}</p>,
        },
        {
          title: page.reportBarrierTitle,
          content: <p>{page.reportBarrierBody}</p>,
        },
      ]}
    />
  );
}
