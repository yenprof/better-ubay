import { ArrowRight, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import {
  loadPublishedDocuments,
  loadPublishedOffices,
} from '../data/browserLoaders';
import {
  allDocumentFilters,
  filterDocuments,
} from '../domain/documentFilters';

const ALL = 'all';

export default function TransparencyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const documents = loadPublishedDocuments();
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
        <p className="section-kicker">Transparency</p>
        <h1>Public documents and records</h1>
        <p>
          Browse verified budgets, procurement notices, reports, ordinances,
          and other public records with their sources.
        </p>
      </div>

      {documents.length === 0 ? (
        <div className="directory-empty" role="status">
          <h2>No verified public documents yet</h2>
          <p>
            Better Ubay has not published a verified public document. Check
            official municipal channels or report a source-backed record.
          </p>
          <Link className="text-link" to="/corrections">
            Report missing or outdated information <ArrowRight aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <div
            className="transparency-filters"
            role="group"
            aria-label="Filter public documents"
          >
            <div className="transparency-filter">
              <label htmlFor="document-type-filter">Document type</label>
              <select
                id="document-type-filter"
                value={selectedType}
                onChange={event => updateFilter('type', event.target.value)}
              >
                <option value={ALL}>All document types</option>
                {documentTypes.map(documentType => (
                  <option key={documentType} value={documentType}>
                    {documentType}
                  </option>
                ))}
              </select>
            </div>

            <div className="transparency-filter">
              <label htmlFor="document-year-filter">Fiscal year</label>
              <select
                id="document-year-filter"
                value={selectedYear}
                onChange={event => updateFilter('year', event.target.value)}
              >
                <option value={ALL}>All fiscal years</option>
                {fiscalYears.map(year => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="transparency-filter">
              <label htmlFor="document-office-filter">Office</label>
              <select
                id="document-office-filter"
                value={selectedOffice}
                onChange={event => updateFilter('office', event.target.value)}
              >
                <option value={ALL}>All offices</option>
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
                <RotateCcw aria-hidden /> Clear filters
              </button>
            )}
          </div>

          <p className="transparency-count" role="status">
            {visibleDocuments.length}{' '}
            {visibleDocuments.length === 1 ? 'document' : 'documents'} shown
          </p>

          {visibleDocuments.length === 0 ? (
            <div className="directory-empty" role="status">
              <h2>No documents match these filters</h2>
              <p>Try another document type, fiscal year, or office.</p>
            </div>
          ) : (
            <div className="directory-grid transparency-results">
              {visibleDocuments.map(document => (
                <Link
                  key={document.id}
                  className="directory-card"
                  to={`/transparency/${document.id}`}
                >
                  <div>
                    <h2>{document.title}</h2>
                    <span>
                      {document.documentType}
                      {document.fiscalYear !== null &&
                        ` · ${document.fiscalYear}`}
                      {` · ${document.publisher}`}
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
