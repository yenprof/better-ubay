import { buildPageMeta } from '../../i18n/seo';
import Home from '../../pages/Home';

// React Router uses this route-module export to preload the responsive hero image.
// eslint-disable-next-line react-refresh/only-export-components
export function links() {
  return [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/municipal-hall-phone.webp',
      media: '(max-width: 700px)',
    },
    {
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/municipal-hall-desktop.webp',
      media: '(min-width: 701px)',
    },
  ];
}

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
