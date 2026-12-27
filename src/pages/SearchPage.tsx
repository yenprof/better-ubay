import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../components/RouteTransition';
import { formatMessage, type Locale } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta?: {
    title?: string;
  };
}

interface PagefindResult {
  data: () => Promise<PagefindResultData>;
}

interface PagefindModule {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
}

interface SearchResult {
  url: string;
  title: string;
  excerpt: string;
}

type IndexState = 'loading' | 'ready' | 'unavailable';
type SearchState = 'idle' | 'searching' | 'done';

async function loadPagefind(locale: Locale): Promise<PagefindModule | null> {
  try {
    const pagefindUrl = `/pagefind/${locale}/pagefind.js`;
    const loaded: unknown = await import(/* @vite-ignore */ pagefindUrl);
    return loaded as PagefindModule;
  } catch {
    return null;
  }
}

function plainExcerpt(excerpt: string): string {
  const stripped = excerpt.replace(/<[^>]+>/g, '');
  if (typeof document === 'undefined') return stripped;
  const textarea = document.createElement('textarea');
  textarea.innerHTML = stripped;
  return textarea.value;
}

function cleanTitle(title: string): string {
  return title.replace(/\s*\|\s*Better Ubay$/, '');
}

export default function SearchPage() {
  const inputId = useId();
  const hintId = useId();
  const [searchParams] = useSearchParams();
  const { locale, messages, to } = useI18n();
  const page = messages.searchPage;
  const [indexState, setIndexState] = useState<IndexState>('loading');
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [searchState, setSearchState] = useState<SearchState>('idle');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchedQuery, setSearchedQuery] = useState('');
  const pagefindRef = useRef<PagefindModule | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadPagefind(locale).then(module => {
      if (cancelled) return;
      if (module) {
        pagefindRef.current = module;
        setIndexState('ready');
      } else {
        setIndexState('unavailable');
      }
    });
    return () => {
      cancelled = true;
      pagefindRef.current = null;
    };
  }, [locale]);

  useEffect(() => {
    if (indexState !== 'ready') return;
    const trimmed = query.trim();
    const pagefind = pagefindRef.current;
    if (!trimmed || !pagefind) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearchState('searching');
      void (async () => {
        try {
          const response = await pagefind.search(trimmed);
          const data = await Promise.all(
            response.results.slice(0, 20).map(result => result.data())
          );
          if (cancelled) return;
          setResults(
            data.map(item => ({
              url: item.url,
              title: cleanTitle(item.meta?.title ?? item.url),
              excerpt: plainExcerpt(item.excerpt),
            }))
          );
          setSearchedQuery(trimmed);
          setSearchState('done');
        } catch {
          if (cancelled) return;
          setIndexState('unavailable');
          setSearchState('idle');
        }
      })();
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [indexState, query]);

  const trimmedQuery = query.trim();
  const resultsAreCurrent =
    searchState === 'done' && searchedQuery === trimmedQuery;

  let statusMessage: string;
  if (indexState === 'loading') {
    statusMessage = page.loadingStatus;
  } else if (indexState === 'unavailable') {
    statusMessage = page.unavailableStatus;
  } else if (!trimmedQuery) {
    statusMessage = page.idleStatus;
  } else if (!resultsAreCurrent) {
    statusMessage = formatMessage(page.searchingStatus, {
      query: trimmedQuery,
    });
  } else if (results.length === 0) {
    statusMessage = formatMessage(page.noResultsStatus, {
      query: searchedQuery,
    });
  } else {
    statusMessage = formatMessage(
      results.length === 1 ? page.resultSingular : page.resultPlural,
      { count: results.length, query: searchedQuery }
    );
  }

  return (
    <section className="directory-page search-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      {indexState === 'ready' && (
        <form
          className="search-form"
          role="search"
          onSubmit={event => event.preventDefault()}
        >
          <label htmlFor={inputId}>{page.formLabel}</label>
          <div className="search-field">
            <Search aria-hidden />
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={page.placeholder}
              autoComplete="off"
              aria-describedby={hintId}
            />
          </div>
          <p className="search-hint" id={hintId}>
            {page.hint}
          </p>
        </form>
      )}

      <p className="search-status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {indexState === 'ready' &&
        trimmedQuery.length > 0 &&
        resultsAreCurrent &&
        results.length === 0 && (
          <div className="directory-empty search-empty">
            <h2>{page.noResultsTitle}</h2>
            <p>
              {formatMessage(page.noResultsDescription, {
                query: searchedQuery,
              })}
            </p>
            <Link className="text-link" to={to('/services')}>
              {page.browseServices}
            </Link>
          </div>
        )}

      {indexState === 'ready' &&
        trimmedQuery.length > 0 &&
        resultsAreCurrent &&
        results.length > 0 && (
          <ol className="search-results">
            {results.map(result => (
              <li key={result.url}>
                <Link to={result.url}>{result.title}</Link>
                <p>{result.excerpt}</p>
              </li>
            ))}
          </ol>
        )}
    </section>
  );
}
