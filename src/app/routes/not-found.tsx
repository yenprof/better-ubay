import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

export function meta() {
  return [
    { title: 'Page Not Found | Better Ubay' },
    { name: 'description', content: 'The requested Better Ubay page was not found.' },
    { name: 'robots', content: 'noindex' },
  ];
}

export default function NotFoundRoute() {
  return (
    <section className="directory-page not-found-page">
      <p className="section-kicker">Error 404</p>
      <h1>Page not found</h1>
      <p>
        The page may have moved or the address may be incorrect. You can return
        to the Better Ubay homepage.
      </p>
      <Link className="button button-primary not-found-link" to="/">
        <ArrowLeft aria-hidden />
        Return to homepage
      </Link>
    </section>
  );
}
