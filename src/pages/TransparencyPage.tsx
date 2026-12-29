import { ArrowRight, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Link } from '../components/RouteTransition';
import { loadListedDocuments } from '../data/browser/documents';
import { loadPublishedOffices } from '../data/browser/offices';
import {
  allDocumentFilters,
  filterDocuments,
} from '../domain/documentFilters';
import { formatMessage } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';

const ALL = 'all';

export default function TransparencyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { messages, to } = useI18n();
  const page = messages.transparencyPage;
  const notYetVerified = messages.common.notYetVerified;
  const documents = loadListedDocuments();
  const offices = loadPublishedOffices();

  const documentTypes = Array.from(
    new Set(documents.map(document => document.documentType))
  ).sort((first, second) => first.localeCompare(second));
  const fiscalYears = Array.from(
    new Set(
      documents
        .map(document => document.fiscalYear)
        .filter((year): year is number => year !== null)
    )
  )
    .sort((first, second) => second - first)
    .map(String);
  const documentOfficeIds = new Set(
    documents
      .map(document => document.officeId)
      .filter((officeId): officeId is string => officeId !== null)
  );
  const officeOptions = offices.filter(office =>
    documentOfficeIds.has(office.id)
  );

  const requestedType = searchParams.get('type') ?? ALL;
  const requestedYear = searchParams.get('year') ?? ALL;
  const requestedOffice = searchParams.get('office') ?? ALL;
  const selectedType = documentTypes.includes(requestedType)
    ? requestedType
    : ALL;
  const selectedYear = fiscalYears.includes(requestedYear)
    ? requestedYear
    : ALL;
  const selectedOffice = officeOptions.some(
    office => office.id === requestedOffice
  )
    ? requestedOffice
    : ALL;
  const selectedFilters = {
    type: selectedType,
    year: selectedYear,
    office: selectedOffice,
  };
  const hasActiveFilters =
    selectedType !== allDocumentFilters.type ||
    selectedYear !== allDocumentFilters.year ||
    selectedOffice !== allDocumentFilters.office;
  const visibleDocuments = filterDocuments(documents, selectedFilters);

  const updateFilter = (
    key: keyof typeof allDocumentFilters,
    value: string
  ) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value === ALL) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  return (
    <section className="directory-page">
      <div className="directory-heading">
        <p className="section-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>

      {documents.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>{page.emptyTitle}</h2>
          <Link
            className="text-link directory-empty-action"
            to={to('/corrections')}
          >
            {page.action} <ArrowRight aria-hidden />
          </Link>
          <p>{page.emptyDescription}</p>
        </div>
      ) : (
        <>
          <div
            className="transparency-filters"
            role="group"
            aria-label={page.filtersAriaLabel}
          >
            <div className="transparency-filter">
              <label htmlFor="document-type-filter">{page.documentType}</label>
              <select
                id="document-type-filter"
                value={selectedType}
                onChange={event => updateFilter('type', event.target.value)}
              >
                <option value={ALL}>{page.allDocumentTypes}</option>
                {documentTypes.map(documentType => (
                  <option key={documentType} value={documentType}>
                    {documentType}
                  </option>
                ))}
              </select>
            </div>

            <div className="transparency-filter">
              <label htmlFor="document-year-filter">{page.fiscalYear}</label>
              <select
                id="document-year-filter"
                value={selectedYear}
                onChange={event => updateFilter('year', event.target.value)}
              >
                <option value={ALL}>{page.allFiscalYears}</option>
                {fiscalYears.map(year => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="transparency-filter">
              <label htmlFor="document-office-filter">{page.office}</label>
              <select
                id="document-office-filter"
                value={selectedOffice}
                onChange={event => updateFilter('office', event.target.value)}
              >
                <option value={ALL}>{page.allOffices}</option>
                {officeOptions.map(office => (
                  <option key={office.id} value={office.id}>
                    {office.name}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="transparency-clear"
                onClick={() => setSearchParams({})}
              >
                <RotateCcw aria-hidden /> {page.clearFilters}
              </button>
            )}
          </div>

          <p className="transparency-count" role="status">
            {formatMessage(
              visibleDocuments.length === 1
                ? page.shownSingular
                : page.shownPlural,
              { count: visibleDocuments.length }
            )}
          </p>

          {visibleDocuments.length === 0 ? (
            <div className="directory-empty" role="status">
              <h2>{page.emptyFilteredTitle}</h2>
              <p>{page.emptyFilteredDescription}</p>
            </div>
          ) : (
            <div className="directory-grid transparency-results">
              {visibleDocuments.map(document => (
                <Link
                  key={document.id}
                  className="directory-card"
                  to={to(`/transparency/${document.id}`)}
                >
                  <div>
                    <h2>{document.title}</h2>
                    <span>
                      {document.documentType}
                      {document.fiscalYear !== null &&
                        ` · ${document.fiscalYear}`}
                      {` · ${document.publisher}`}
                      {document.status === 'draft' && ` · ${notYetVerified}`}
                    </span>
                  </div>
                  <ArrowRight aria-hidden />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
