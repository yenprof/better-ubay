import { buildPageMeta } from '../../i18n/seo';
import TransparencyPage from '../../pages/TransparencyPage';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildPageMeta(location.pathname, 'transparency');
}

export default function TransparencyRoute() {
  return <TransparencyPage />;
}
