import TrustPage from '../../components/TrustPage';
import { buildPageMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'sources');
}

export default function SourcesRoute() {
  const { messages } = useI18n();
  const page = messages.sourcesPage;

  return (
    <TrustPage
      kicker={page.kicker}
      title={page.title}
      description={page.description}
      sections={[
        {
          title: page.publishedSourcesTitle,
          content: <p>{page.publishedSourcesBody}</p>,
        },
        {
          title: page.sourceRequirementsTitle,
          content: <p>{page.sourceRequirementsBody}</p>,
        },
        {
          title: page.logoMapTitle,
          content: (
            <p>
              {page.logoMapLead}
              <a href="https://github.com/faeldon/philippines-json-maps">
                philippines-json-maps
              </a>
              {page.logoMapTail}
            </p>
          ),
        },
        {
          title: page.externalServicesTitle,
          content: <p>{page.externalServicesBody}</p>,
        },
      ]}
    />
  );
}
