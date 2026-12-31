import {
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Form } from './RouteTransition';
import type { SearchSourceData } from '../data/browser/searchData';
import { searchSite, type SiteSearchResult } from '../domain/search';
import { formatMessage } from '../i18n/locale';
import { buildStaticSearchPages } from '../i18n/searchPages';
import { useI18n } from '../i18n/useI18n';

export type SearchBoxVariant = 'hero' | 'page' | 'directory' | 'header';

export interface SearchBoxProps {
  variant: SearchBoxVariant;
  label: string;
  placeholder: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  hint?: string;
  inputId?: string;
  onNavigate?: () => void;
}

let sourceDataPromise: Promise<SearchSourceData> | null = null;

function loadSourceData(): Promise<SearchSourceData> {
  sourceDataPromise ??= import('../data/browser/searchData').then(module =>
    module.loadSearchSourceData()
  );
  return sourceDataPromise;
}

const formClassNames: Record<SearchBoxVariant, string> = {
  hero: 'home-search',
  page: 'search-form',
  directory: 'service-search-field',
  header: 'header-search',
};

const controlClassNames: Record<SearchBoxVariant, string> = {
  hero: 'home-search-control',
  page: 'search-field',
  directory: 'service-search-box',
  header: 'header-search-control',
};

function suggestionMeta(result: SiteSearchResult): string {
  if (result.kind === 'service') return result.officeName ?? '';
  if (result.kind === 'office' || result.kind === 'barangay') {
    return result.description;
  }
  return '';
}

export default function SearchBox({
  variant,
  label,
  placeholder,
  value,
  defaultValue = '',
  onValueChange,
  hint,
  inputId,
  onNavigate,
}: SearchBoxProps) {
  const generatedId = useId();
  const navigate = useNavigate();
  const { messages, to, locale } = useI18n();
  const resolvedInputId = inputId ?? `${generatedId}-input`;
  const listboxId = `${generatedId}-listbox`;
  const hintId = `${generatedId}-hint`;
  const autoOpenSuggestions = variant !== 'directory';
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [sourceData, setSourceData] = useState<SearchSourceData | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const currentValue = value ?? internalValue;
  const pageIndex = useMemo(
    () => buildStaticSearchPages(messages),
    [messages]
  );

  const suggestions = useMemo(() => {
    if (
      !autoOpenSuggestions ||
      !sourceData ||
      currentValue.trim() === ''
    ) {
      return [];
    }
    const response = searchSite({
      query: currentValue,
      services: sourceData.services,
      offices: sourceData.offices,
      barangays: sourceData.barangays,
    pages: pageIndex,
    categoryLabels: messages.servicesPage.categoryLabels,
    locale,
    formatBarangayMeta: barangay =>
        formatMessage(messages.barangaysPage.cardMeta, {
          psgcCode: barangay.psgcCode,
          municipality: barangay.municipality,
        }),
    });
    return response.flat.slice(0, 8);
  }, [autoOpenSuggestions, currentValue, locale, messages, pageIndex, sourceData]);

  const suggestionsOpen = open && suggestions.length > 0;
  const visibleActiveIndex =
    suggestionsOpen &&
    activeIndex >= 0 &&
    activeIndex < suggestions.length
      ? activeIndex
      : -1;
  const activeOptionId =
    visibleActiveIndex >= 0
      ? `${listboxId}-option-${visibleActiveIndex}`
      : undefined;

  const ensureData = () => {
    if (sourceData) return;
    void loadSourceData()
      .then(setSourceData)
      .catch(() => {
        sourceDataPromise = null;
      });
  };

  const updateValue = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
  };

  const closeSuggestions = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const chooseSuggestion = (result: SiteSearchResult) => {
    closeSuggestions();
    onNavigate?.();
    navigate(to(result.path), { viewTransition: true });
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    updateValue(nextValue);
    setActiveIndex(-1);
    if (autoOpenSuggestions) {
      setOpen(nextValue.trim().length > 0);
      ensureData();
    }
  };

  const handleFocus = () => {
    if (!autoOpenSuggestions || currentValue.trim() === '') return;
    ensureData();
    setOpen(true);
  };

  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    const nextTarget = event.relatedTarget;
    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      closeSuggestions();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!autoOpenSuggestions) return;
    if (event.key === 'ArrowDown') {
      if (!suggestionsOpen) {
        ensureData();
        if (currentValue.trim().length > 0) setOpen(true);
        if (suggestions.length > 0) {
          event.preventDefault();
          setActiveIndex(0);
        }
        return;
      }
      event.preventDefault();
      setActiveIndex(index => (index + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      if (!suggestionsOpen) return;
      event.preventDefault();
      setActiveIndex(index =>
        index <= 0 ? suggestions.length - 1 : index - 1
      );
    } else if (event.key === 'Escape') {
      if (suggestionsOpen) {
        event.preventDefault();
        closeSuggestions();
      }
    } else if (event.key === 'Enter' && visibleActiveIndex >= 0) {
      event.preventDefault();
      const selected = suggestions[visibleActiveIndex];
      if (selected) chooseSuggestion(selected);
    }
  };

  const hideLabel = variant === 'header';
  const showLeadingIcon = variant === 'page' || variant === 'directory';

  return (
    <Form
      className={formClassNames[variant]}
      action={to('/search')}
      method="get"
      role="search"
      onBlur={handleBlur}
      onSubmit={() => {
        closeSuggestions();
        onNavigate?.();
      }}
    >
      <label
        className={hideLabel ? 'visually-hidden' : undefined}
        htmlFor={resolvedInputId}
      >
        {label}
      </label>
      <div className="search-box-anchor">
        <div className={controlClassNames[variant]}>
          {showLeadingIcon && <Search aria-hidden />}
          <input
            id={resolvedInputId}
            type="search"
            name="q"
            value={currentValue}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="search"
            onChange={handleChange}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            aria-autocomplete="list"
            aria-controls={suggestionsOpen ? listboxId : undefined}
            aria-activedescendant={activeOptionId}
            aria-describedby={hint ? hintId : undefined}
          />
          {variant === 'hero' && (
            <button type="submit">
              <Search aria-hidden />
              <span>{messages.searchPage.kicker}</span>
            </button>
          )}
          {variant === 'header' && (
            <button type="submit" aria-label={messages.searchPage.kicker}>
              <Search aria-hidden />
            </button>
          )}
        </div>

        {suggestionsOpen && (
          <ul
            className="search-suggestions"
            id={listboxId}
            role="listbox"
            aria-label={messages.searchPage.suggestionsLabel}
          >
            {suggestions.map((result, index) => {
              const meta = suggestionMeta(result);
              return (
                <li
                  key={`${result.kind}-${result.id}`}
                  id={`${listboxId}-option-${index}`}
                  className="search-suggestion"
                  role="option"
                  aria-selected={index === visibleActiveIndex}
                  data-kind={result.kind}
                  data-path={result.path}
                  onMouseDown={event => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => chooseSuggestion(result)}
                >
                  <span className="search-suggestion-title">
                    {result.title}
                  </span>
                  {(meta !== '' || result.isUnverified) && (
                    <span className="search-suggestion-meta">
                      {meta}
                      {result.isUnverified && (
                        <span className="status-badge status-badge-unverified">
                          {messages.common.notYetVerified}
                        </span>
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="visually-hidden" aria-live="polite">
          {suggestionsOpen
            ? formatMessage(
                suggestions.length === 1
                  ? messages.searchPage.suggestionsAvailableSingular
                  : messages.searchPage.suggestionsAvailablePlural,
                { count: suggestions.length }
              )
            : ''}
        </p>
      </div>
      {hint && (
        <p className="search-hint" id={hintId}>
          {hint}
        </p>
      )}
    </Form>
  );
}
