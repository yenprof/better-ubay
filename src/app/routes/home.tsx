import { buildPageMeta } from '../../i18n/seo';
import Home from '../../pages/Home';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'home');
}

export default function HomeRoute() {
  return <Home />;
}
