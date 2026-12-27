import { buildPageMeta } from '../../i18n/seo';
import DirectoryPage from '../../pages/DirectoryPage';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'news');
}

export default function NewsRoute() {
  return <DirectoryPage kind="news" />;
}
