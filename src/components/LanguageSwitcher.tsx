import { useLocation } from 'react-router';
import { Link } from './RouteTransition';
import { switchLocalePath } from '../i18n/locale';
import { isCebuanoCopyReviewed } from '../i18n/messages';
import { useI18n } from '../i18n/useI18n';

export function LanguageSwitcherLinks({ draft = false }: { draft?: boolean }) {
  const location = useLocation();
  const { locale, messages } = useI18n();
  const labels = messages.languageSwitcher;

  return (
    <div
      className="language-switcher"
      role="group"
      aria-label={labels.ariaLabel}
    >
      <Link
        to={switchLocalePath(
          location.pathname,
          location.search,
          location.hash,
          'en'
        )}
        lang="en"
        hrefLang="en"
        aria-current={locale === 'en' ? 'page' : undefined}
      >
        {labels.english}
      </Link>
      <Link
        to={switchLocalePath(
          location.pathname,
          location.search,
          location.hash,
          'ceb'
        )}
        lang="ceb"
        hrefLang="ceb"
        aria-current={locale === 'ceb' ? 'page' : undefined}
        aria-label={
          draft ? `${labels.cebuano} - draft, not reviewed` : undefined
        }
      >
        {labels.cebuano}
        {draft && (
          <span className="language-switcher-draft">Draft - not reviewed</span>
        )}
      </Link>
    </div>
  );
}

export default function LanguageSwitcher() {
  const copyReviewed = isCebuanoCopyReviewed();
  const localReviewPreview =
    import.meta.env.VITE_CEBUANO_REVIEW_PREVIEW === 'true';

  if (!copyReviewed && !localReviewPreview) return null;
  return <LanguageSwitcherLinks draft={!copyReviewed} />;
}
