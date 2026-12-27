import { ArrowLeft } from 'lucide-react';
import { Link } from '../../components/RouteTransition';
import { buildNotFoundMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
}: {
  location: { pathname: string };
}) {
  return buildNotFoundMeta(location.pathname);
}

export default function NotFoundRoute() {
  const { messages, to } = useI18n();
  const page = messages.notFoundPage;

  return (
    <section className="directory-page not-found-page">
      <p className="section-kicker">{page.kicker}</p>
      <h1>{page.title}</h1>
      <p>{page.description}</p>
      <Link className="button button-primary not-found-link" to={to('/')}>
        <ArrowLeft aria-hidden />
        {page.back}
      </Link>
    </section>
  );
}
