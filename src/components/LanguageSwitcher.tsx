import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router';
import { Link } from './RouteTransition';
import { switchLocalePath, type Locale } from '../i18n/locale';
import { isCebuanoCopyReviewed } from '../i18n/messages';
import { useI18n } from '../i18n/useI18n';

export function LanguageSwitcherLinks({ draft = false }: { draft?: boolean }) {
  const location = useLocation();
  const { locale, messages } = useI18n();
  const labels = messages.languageSwitcher;
  const routeKey = `${location.pathname}${location.search}${location.hash}`;
  const [openForKey, setOpenForKey] = useState<string | null>(null);
  const open = openForKey === routeKey;
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const options: {
    code: Locale;
    label: string;
    isDraft: boolean;
  }[] = [
    { code: 'en', label: labels.english, isDraft: false },
    { code: 'ceb', label: labels.cebuano, isDraft: draft },
  ];
  const currentOption =
    options.find(option => option.code === locale) ?? options[0];
  const alternateOptions = options.filter(option => option.code !== locale);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpenForKey(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenForKey(null);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="language-switcher"
      role="group"
      aria-label={labels.ariaLabel}
    >
      <button
        ref={triggerRef}
        type="button"
        className="language-trigger"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpenForKey(value => (value === routeKey ? null : routeKey))}
      >
        <span lang={currentOption.code}>{currentOption.label}</span>
        {currentOption.isDraft && (
          <span className="language-switcher-draft">Draft - not reviewed</span>
        )}
        <ChevronDown aria-hidden />
      </button>

      <ul
        id={menuId}
        className="language-menu"
        hidden={!open}
      >
        {alternateOptions.map(option => (
          <li key={option.code}>
            <Link
              to={switchLocalePath(
                location.pathname,
                location.search,
                location.hash,
                option.code
              )}
              lang={option.code}
              hrefLang={option.code}
              aria-label={
                option.isDraft
                  ? `${option.label} - draft, not reviewed`
                  : undefined
              }
              onClick={() => setOpenForKey(null)}
            >
              {option.label}
              {option.isDraft && (
                <span className="language-switcher-draft">
                  Draft - not reviewed
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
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
