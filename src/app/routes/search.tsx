import { buildPageMeta } from '../../i18n/seo';
import SearchPage from '../../pages/SearchPage';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'search');
}

export default function SearchRoute() {
  return <SearchPage />;
}
