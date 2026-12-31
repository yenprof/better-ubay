import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Link } from '../components/RouteTransition';
import SearchBox from '../components/SearchBox';
import { loadSearchSourceData } from '../data/browser/searchData';
import { searchSite, type SiteSearchResult } from '../domain/search';
import { formatMessage } from '../i18n/locale';
import { buildStaticSearchPages } from '../i18n/searchPages';
import { useI18n } from '../i18n/useI18n';

type ResultGroupKey = 'services' | 'offices' | 'barangays' | 'pages';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const { messages, to, locale } = useI18n();
  const page = messages.searchPage;
  const queryParam = searchParams.get('q') ?? '';
  const [queryState, setQueryState] = useState({
    param: queryParam,
    value: queryParam,
  });

  let query = queryState.value;
  if (queryState.param !== queryParam) {
    query = queryParam;
    setQueryState({ param: queryParam, value: queryParam });
  }

  const handleQueryChange = (nextQuery: string) => {
    setQueryState({ param: queryParam, value: nextQuery });
  };

  const sourceData = loadSearchSourceData();
  const staticPages = buildStaticSearchPages(messages);
  const trimmedQuery = query.trim();
  const response = searchSite({
    query,
    services: sourceData.services,
    offices: sourceData.offices,
    barangays: sourceData.barangays,
    pages: staticPages,
    categoryLabels: messages.servicesPage.categoryLabels,
    locale,
    formatBarangayMeta: barangay =>
      formatMessage(messages.barangaysPage.cardMeta, {
        psgcCode: barangay.psgcCode,
        municipality: barangay.municipality,
      }),
  });

  const groups: {
    key: ResultGroupKey;
    heading: string;
    results: SiteSearchResult[];
  }[] = [
    {
      key: 'services',
      heading: page.resultsServicesHeading,
      results: response.groups.services,
    },
    {
      key: 'offices',
      heading: page.resultsOfficesHeading,
      results: response.groups.offices,
    },
    {
      key: 'barangays',
      heading: page.resultsBarangaysHeading,
      results: response.groups.barangays,
    },
    {
      key: 'pages',
      heading: page.resultsPagesHeading,
      results: response.groups.pages,
    },
  ];

  let statusMessage: string;
  if (trimmedQuery === '') {
    statusMessage = page.idleStatus;
  } else if (response.total === 0) {
    statusMessage = formatMessage(page.noResultsStatus, {
      query: trimmedQuery,
    });
  } else {
    statusMessage = formatMessage(
      response.total === 1 ? page.resultSingular : page.resultPlural,
      { count: response.total, query: trimmedQuery }
    );
  }

  return (
    <section className="directory-page search-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      <SearchBox
        variant="page"
        label={page.formLabel}
        placeholder={page.placeholder}
        hint={page.hint}
        value={query}
        onValueChange={handleQueryChange}
      />

      <p className="search-status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {trimmedQuery.length > 0 && response.total === 0 && (
        <div className="directory-empty search-empty">
          <h2>{page.noResultsTitle}</h2>
          <p>
            {formatMessage(page.noResultsDescription, {
              query: trimmedQuery,
            })}
          </p>
          <Link className="text-link" to={to('/services')}>
            {page.browseServices}
          </Link>
        </div>
      )}

      {trimmedQuery.length > 0 && response.total > 0 && (
        <div className="search-results">
          {groups
            .filter(group => group.results.length > 0)
            .map(group => (
              <section
                key={group.key}
                className="search-result-group"
                data-group={group.key}
                aria-labelledby={`search-group-${group.key}`}
              >
                <h2 id={`search-group-${group.key}`}>{group.heading}</h2>
                <ol className="search-result-list">
                  {group.results.map(result => {
                    const meta =
                      result.kind === 'service'
                        ? [result.categoryLabel, result.officeName]
                            .filter(Boolean)
                            .join(' · ')
                        : '';
                    return (
                      <li
                        key={`${result.kind}-${result.id}`}
                        className="search-result-item"
                        data-kind={result.kind}
                      >
                        <Link to={to(result.path)}>{result.title}</Link>
                        {(meta !== '' || result.isUnverified) && (
                          <p className="search-result-meta">
                            {meta !== '' && <span>{meta}</span>}
                            {result.isUnverified && (
                              <span className="status-badge status-badge-unverified">
                                {messages.common.notYetVerified}
                              </span>
                            )}
                          </p>
                        )}
                        {result.description !== '' && (
                          <p className="search-result-description">
                            {result.description}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
        </div>
      )}
    </section>
  );
}
