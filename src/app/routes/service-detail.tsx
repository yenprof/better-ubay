import { ChevronRight } from 'lucide-react';
import { useParams } from 'react-router';
import { Link } from '../../components/RouteTransition';
import { loadListedOfficeById } from '../../data/browser/offices';
import {
  loadListedServiceById,
  loadListedServices,
} from '../../data/browser/services';
import { loadSources } from '../../data/browser/sources';
import type {
  RequirementItem,
  Service,
  ServiceFee,
  ServiceStep,
  Source,
} from '../../domain/schemas';
import { dateLocale, formatMessage, localeFromPath } from '../../i18n/locale';
import { buildPageMeta, buildRecordMeta } from '../../i18n/seo';
import { useI18n } from '../../i18n/useI18n';

export function meta({
  location,
  params,
}: {
  location: { pathname: string };
  params?: { slug?: string };
}) {
  const service = params?.slug ? loadListedServiceById(params.slug) : null;
  if (service) {
    const isCeb = localeFromPath(location.pathname) === 'ceb';
    const title = isCeb && service.titleCeb ? service.titleCeb : service.title;
    const summary =
      isCeb && service.summaryCeb
        ? service.summaryCeb
        : service.summary ?? `${service.title} (${service.category}) in Ubay, Bohol.`;
    return buildRecordMeta(location.pathname, title, summary);
  }
  return buildPageMeta(location.pathname, 'serviceDetail');
}

function normalizeRequirement(entry: string | RequirementItem): RequirementItem {
  if (typeof entry === 'string') {
    return { item: entry };
  }
  return entry;
}

function normalizeStep(entry: string | ServiceStep): ServiceStep {
  if (typeof entry === 'string') {
    return { action: entry };
  }
  return entry;
}

function formatPageLabel(
  pages: number[] | null | undefined,
  singular: string,
  plural: string
): string | null {
  const range = formatPdfPages(pages);
  if (!range || !pages) return null;
  return formatMessage(pages.length === 1 ? singular : plural, {
    pages: range,
  });
}

function normalizeFee(entry: string | ServiceFee): ServiceFee {
  if (typeof entry === 'string') {
    return { label: entry };
  }
  return entry;
}

function groupByOptionalCase<T extends { group?: string | null }>(
  items: T[]
): Array<{ heading: string | null; items: T[] }> {
  const groups: Array<{ heading: string | null; items: T[] }> = [];
  const indexByHeading = new Map<string | null, number>();

  for (const item of items) {
    const heading = item.group?.trim() ? item.group.trim() : null;
    const existingIndex = indexByHeading.get(heading);
    if (existingIndex === undefined) {
      indexByHeading.set(heading, groups.length);
      groups.push({ heading, items: [item] });
    } else {
      groups[existingIndex]?.items.push(item);
    }
  }

  return groups;
}

function formatPdfPages(pages: number[] | null | undefined): string | null {
  if (!pages || pages.length === 0) return null;
  const sorted = Array.from(new Set(pages)).sort((a, b) => a - b);
  if (sorted.length === 1) return String(sorted[0]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const isContiguous =
    first !== undefined &&
    last !== undefined &&
    last - first + 1 === sorted.length;
  return isContiguous ? `${first}–${last}` : sorted.join(', ');
}

export default function ServiceDetailRoute() {
  const { slug } = useParams();
  const { locale, messages, to } = useI18n();
  const page = messages.serviceDetail;
  const notYetVerified = messages.common.notYetVerified;

  const service = loadListedServiceById(slug ?? '');
  const serviceTitle =
    locale === 'ceb' && service?.titleCeb ? service.titleCeb : service?.title;
  const serviceSummary =
    locale === 'ceb' && service?.summaryCeb ? service.summaryCeb : service?.summary;

  if (!service) {
    return (
      <section className="directory-page not-found-page">
        <p className="section-kicker">{page.notFoundKicker}</p>
        <h1>{page.notFoundTitle}</h1>
        <p>{page.notFoundDescription}</p>
        <Link
          className="button button-primary not-found-link"
          to={to('/services')}
        >
          {page.back}
        </Link>
      </section>
    );
  }

  const office = loadListedOfficeById(service.officeId);
  const sources: Source[] = loadSources().filter(source =>
    service.sourceIds.includes(source.id)
  );
  const allServices = loadListedServices();
  const relatedServices: Service[] =
    service.relatedServiceIds && service.relatedServiceIds.length > 0
      ? service.relatedServiceIds
          .filter(id => id !== service.id)
          .map(id => allServices.find(item => item.id === id))
          .filter((item): item is Service => item !== undefined)
      : allServices
          .filter(
            item => item.id !== service.id && item.officeId === service.officeId
          )
          .slice(0, 4);

  const isUnverified =
    service.status === 'draft' || service.verification === 'unverified';
  const reviewDate = service.lastReviewed
    ? new Date(service.lastReviewed).toLocaleDateString(dateLocale(locale))
    : null;
  const pdfPageLabel = formatPageLabel(
    service.sourcePdfPages,
    page.pdfPageSingular,
    page.pdfPagePlural
  );
  const printedPageLabel = formatPageLabel(
    service.printedCharterPages,
    page.printedCharterPageSingular,
    page.printedCharterPagePlural
  );

  const keyFee =
    service.feesTotal ??
    (service.fees && service.fees.length === 0 ? page.confirmedFree : null);
  const whereToGo = service.whereToGo ?? office?.address ?? null;
  const officeHours = office?.hours ?? null;

  const requirementGroups = service.requirements
    ? groupByOptionalCase(service.requirements.map(normalizeRequirement))
    : [];
  const feeGroups = service.fees
    ? groupByOptionalCase(service.fees.map(normalizeFee))
    : [];
  const steps = service.steps ? service.steps.map(normalizeStep) : [];

  return (
    <article className="directory-page service-guide">
      <div className="service-guide-inner">
        {/* 1. Breadcrumb, office name, title, one plain sentence */}
        <header className="service-guide-header">
          <nav className="service-breadcrumb" aria-label={page.breadcrumbLabel}>
            <Link to={to('/services')}>{page.breadcrumbServices}</Link>
            {office && (
              <>
                <ChevronRight aria-hidden />
                <Link to={to(`/government/offices/${office.id}`)}>
                  {office.name}
                </Link>
              </>
            )}
          </nav>

          <p className="section-kicker">
            {office ? office.name : service.category}
          </p>
          <h1>{serviceTitle}</h1>
          {serviceSummary && (
            <p className="service-guide-summary">{serviceSummary}</p>
          )}
          {isUnverified && (
            <p className="service-guide-status">
              <span className="status-badge status-badge-unverified">
                {notYetVerified}
              </span>
            </p>
          )}
        </header>

        {locale === 'ceb' && (
          <p className="translation-notice" role="note">
            {page.unreviewedGuideNotice}
          </p>
        )}

        {/* 2. Key facts: 2x2 on phones, 4-across on wider screens */}
        <section
          className="service-guide-section"
          aria-labelledby="key-facts-heading"
        >
          <h2 id="key-facts-heading" className="visually-hidden">
            {page.keyFacts}
          </h2>
          <dl className="service-key-facts">
            {service.classification && (
              <div>
                <dt>{page.classification}</dt>
                <dd>{service.classification}</dd>
              </div>
            )}
            {service.transactionType && (
              <div>
                <dt>{page.transactionType}</dt>
                <dd>{service.transactionType}</dd>
              </div>
            )}
            <div>
              <dt>{page.fee}</dt>
              <dd>{keyFee ?? notYetVerified}</dd>
            </div>
            <div>
              <dt>{page.processingTime}</dt>
              <dd>{service.processingTime ?? notYetVerified}</dd>
            </div>
            <div>
              <dt>{page.whereToGo}</dt>
              <dd>{whereToGo ?? notYetVerified}</dd>
            </div>
            <div>
              <dt>{page.officeHours}</dt>
              <dd>{officeHours ?? notYetVerified}</dd>
            </div>
          </dl>
        </section>

        {/* 3. Requirements checklist with "where to get it", grouped only if source does */}
        <section
          className="service-guide-section"
          aria-labelledby="requirements-heading"
        >
          <h2 id="requirements-heading">{page.requirements}</h2>
          {service.whoCanApply && (
            <p className="service-who-can-apply">
              <strong>{page.whoCanApply}:</strong> {service.whoCanApply}
            </p>
          )}
          {requirementGroups.length === 0 ? (
            <p className="service-empty-value">{notYetVerified}</p>
          ) : (
            requirementGroups.map((group, groupIndex) => (
              <div
                className="service-group-block"
                key={group.heading ?? `requirements-default-${groupIndex}`}
              >
                {group.heading && <h3>{group.heading}</h3>}
                <ul className="service-checklist">
                  {group.items.map((requirement, itemIndex) => (
                    <li key={`${requirement.item}-${itemIndex}`}>
                      <span className="service-check-mark" aria-hidden />
                      <div className="service-check-copy">
                        <span className="service-check-item">
                          {requirement.item}
                        </span>
                        {requirement.description && (
                          <span className="service-check-where">
                            {requirement.description}
                          </span>
                        )}
                        {requirement.copies && (
                          <span className="service-check-where">
                            {page.requirementCopies}: {requirement.copies}
                          </span>
                        )}
                        {requirement.originalOrPhotocopy && (
                          <span className="service-check-where">
                            {page.requirementOriginalOrPhotocopy}:{' '}
                            {requirement.originalOrPhotocopy}
                          </span>
                        )}
                        {requirement.conditions && (
                          <span className="service-check-where">
                            {page.requirementConditions}:{' '}
                            {requirement.conditions}
                          </span>
                        )}
                        {requirement.issuingAuthority && (
                          <span className="service-check-where">
                            {page.requirementIssuingAuthority}:{' '}
                            {requirement.issuingAuthority}
                          </span>
                        )}
                        <span className="service-check-where">
                          {page.whereToGet}:{' '}
                          {requirement.whereToGet ?? notYetVerified}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </section>

        {/* 4. Steps: numbered, one resident action each, with per-step fee and time */}
        <section
          className="service-guide-section"
          aria-labelledby="steps-heading"
        >
          <h2 id="steps-heading">{page.steps}</h2>
          {steps.length === 0 ? (
            <p className="service-empty-value">{notYetVerified}</p>
          ) : (
            <ol className="service-steps">
              {steps.map((step, index) => (
                <li key={`${step.clientAction ?? step.action ?? step.agencyAction}-${index}`}>
                  <span className="service-step-number" aria-hidden>
                    {index + 1}
                  </span>
                  <div className="service-step-body">
                    {step.clientAction && (
                      <div className="service-step-block">
                        <p className="service-step-label">
                          {page.clientAction}
                        </p>
                        <p className="service-step-action">
                          {step.clientAction}
                        </p>
                      </div>
                    )}
                    {!step.clientAction && step.action && (
                      <p className="service-step-action">{step.action}</p>
                    )}
                    {(step.agencyAction ||
                      (step.agencyActions &&
                        step.agencyActions.length > 0)) && (
                      <div className="service-step-block">
                        <p className="service-step-label">
                          {page.agencyAction}
                        </p>
                        {step.agencyAction && (
                          <p className="service-step-action">
                            {step.agencyAction}
                          </p>
                        )}
                        {step.agencyActions &&
                          step.agencyActions.length > 0 && (
                            <ol className="service-agency-actions">
                              {step.agencyActions.map((agencyAction, actionIndex) => (
                                <li
                                  key={`${agencyAction.action}-${actionIndex}`}
                                >
                                  <p className="service-step-action">
                                    {agencyAction.action}
                                  </p>
                                  {(agencyAction.fee ||
                                    agencyAction.time ||
                                    agencyAction.responsible) && (
                                    <p className="service-step-meta">
                                      {agencyAction.fee && (
                                        <span>
                                          <strong>{page.stepFee}:</strong>{' '}
                                          {agencyAction.fee}
                                        </span>
                                      )}
                                      {agencyAction.time && (
                                        <span>
                                          <strong>{page.stepTime}:</strong>{' '}
                                          {agencyAction.time}
                                        </span>
                                      )}
                                      {agencyAction.responsible && (
                                        <span>
                                          <strong>
                                            {page.responsiblePersonnelShort}:
                                          </strong>{' '}
                                          {agencyAction.responsible}
                                        </span>
                                      )}
                                    </p>
                                  )}
                                </li>
                              ))}
                            </ol>
                          )}
                      </div>
                    )}
                    {step.responsible && (
                      <p className="service-step-meta">
                        <span>
                          <strong>{page.responsiblePersonnel}:</strong>{' '}
                          {step.responsible}
                        </span>
                      </p>
                    )}
                    {(step.fee || step.time) && (
                      <p className="service-step-meta">
                        {step.fee && (
                          <span>
                            <strong>{page.stepFee}:</strong> {step.fee}
                          </span>
                        )}
                        {step.time && (
                          <span>
                            <strong>{page.stepTime}:</strong> {step.time}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* 5. Fees: itemised, with total as printed */}
        <section
          className="service-guide-section"
          aria-labelledby="fees-heading"
        >
          <h2 id="fees-heading">{page.feesHeading}</h2>
          {service.fees === null ? (
            <p className="service-empty-value">{notYetVerified}</p>
          ) : service.fees.length === 0 ? (
            <p className="service-empty-value">{page.confirmedFree}</p>
          ) : (
            <>
              {feeGroups.map((group, groupIndex) => (
                <div
                  className="service-group-block"
                  key={group.heading ?? `fees-default-${groupIndex}`}
                >
                  {group.heading && <h3>{group.heading}</h3>}
                  <dl className="service-fee-list">
                    {group.items.map((fee, feeIndex) => (
                      <div key={`${fee.label}-${feeIndex}`}>
                        <dt>{fee.label}</dt>
                        <dd>{fee.amount ?? notYetVerified}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              <p className="service-fee-total">
                <span>{page.feesTotalLabel}</span>
                <strong>{service.feesTotal ?? notYetVerified}</strong>
              </p>
            </>
          )}
        </section>

        {/* 6. Office contact, related services, source with PDF page, last reviewed, Report a correction */}
        <footer className="service-guide-footer">
          <section
            className="service-footer-block"
            aria-labelledby="office-contact-heading"
          >
            <h2 id="office-contact-heading">{page.officeContact}</h2>
            {office ? (
              <dl className="service-contact-list">
                <dt>{page.place}</dt>
                <dd>
                  <Link to={to(`/government/offices/${office.id}`)}>
                    {office.name}
                  </Link>
                </dd>
                <dt>{page.whereToGo}</dt>
                <dd>{office.address ?? notYetVerified}</dd>
                <dt>{page.phone}</dt>
                <dd>
                  {office.phone ? (
                    <a href={`tel:${office.phone}`}>{office.phone}</a>
                  ) : (
                    notYetVerified
                  )}
                </dd>
                <dt>{page.officeHours}</dt>
                <dd>{office.hours ?? notYetVerified}</dd>
                {office.email && (
                  <>
                    <dt>{page.email}</dt>
                    <dd>
                      <a href={`mailto:${office.email}`}>{office.email}</a>
                    </dd>
                  </>
                )}
                {office.website && (
                  <>
                    <dt>{messages.common.officialWebsite}</dt>
                    <dd>
                      <a href={office.website} target="_blank" rel="noreferrer">
                        {messages.common.officialWebsite}
                      </a>
                    </dd>
                  </>
                )}
              </dl>
            ) : (
              <p className="service-empty-value">{notYetVerified}</p>
            )}
          </section>

          {relatedServices.length > 0 && (
            <section
              className="service-footer-block"
              aria-labelledby="related-services-heading"
            >
              <h2 id="related-services-heading">{page.relatedServices}</h2>
              <ul className="service-related-list">
                {relatedServices.map(related => (
                  <li key={related.id}>
                    <Link to={to(`/services/${related.id}`)}>
                      {locale === 'ceb' && related.titleCeb
                        ? related.titleCeb
                        : related.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section
            className="service-footer-block"
            aria-labelledby="sources-heading"
          >
            <h2 id="sources-heading">{page.sources}</h2>
            {sources.length > 0 ? (
              <ul className="service-source-list">
                {sources.map(source => (
                  <li key={source.id}>
                    {source.url ? (
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title}
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                    <small>
                      {source.publisher}
                      {source.documentDate && ` — ${source.documentDate}`}
                      {pdfPageLabel && ` · ${pdfPageLabel}`}
                      {printedPageLabel && ` · ${printedPageLabel}`}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="service-empty-value">{notYetVerified}</p>
            )}
            {service.sourceNote && (
              <p className="service-source-note" role="note">
                <strong>{page.sourceNoteLabel}:</strong> {service.sourceNote}
              </p>
            )}
          </section>

          <section
            className="service-footer-block"
            aria-labelledby="review-heading"
          >
            <h2 id="review-heading">{page.review}</h2>
            <dl className="service-contact-list">
              <dt>{page.verificationStatus}</dt>
              <dd>{service.verification.replaceAll('-', ' ')}</dd>
              {service.verificationStatus && (
                <>
                  <dt>{page.officeConfirmation}</dt>
                  <dd>
                    {
                      messages.common.confirmationStatusLabels[
                        service.verificationStatus
                      ]
                    }
                  </dd>
                </>
              )}
              {service.extractionDate && (
                <>
                  <dt>{page.extractionDate}</dt>
                  <dd>
                    <time dateTime={service.extractionDate}>
                      {service.extractionDate}
                    </time>
                  </dd>
                </>
              )}
              <dt>{page.lastReviewed}</dt>
              <dd>{reviewDate ?? notYetVerified}</dd>
            </dl>
            {service.verificationNote && (
              <p className="service-source-note" role="note">
                <strong>{page.verificationNote}:</strong>{' '}
                {service.verificationNote}
              </p>
            )}
            <Link className="text-link" to={to('/corrections')}>
              {page.reportCorrection}
            </Link>
          </section>
        </footer>
      </div>
    </article>
  );
}
