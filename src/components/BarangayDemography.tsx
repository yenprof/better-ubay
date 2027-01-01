import type { ReactNode } from 'react';
import { Ruler, UsersRound } from 'lucide-react';
import { dateLocale } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';
import {
  CENSUS_REFERENCE_DATE,
  hectaresToSquareKilometers,
} from '../domain/barangayStats';
import type { Barangay } from '../domain/schemas';

function StatReference({
  href,
  children,
}: {
  href: string | null | undefined;
  children: ReactNode;
}) {
  if (href) {
    return (
      <a
        className="stat-card-reference"
        href={href}
        target="_blank"
        rel="noreferrer"
      >
        {children}
      </a>
    );
  }
  return (
    <span className="stat-card-reference stat-card-reference-plain">
      {children}
    </span>
  );
}

export default function BarangayDemography({
  barangay,
  populationSourceUrl,
  landSourceUrl,
}: {
  barangay: Barangay;
  populationSourceUrl: string | null;
  landSourceUrl: string | null;
}) {
  const { locale, messages } = useI18n();
  const page = messages.barangayDetail;
  const numberFormat = new Intl.NumberFormat(
    locale === 'ceb' ? 'ceb-PH' : 'en-PH'
  );
  const censusDate = new Date(CENSUS_REFERENCE_DATE).toLocaleDateString(
    dateLocale(locale),
    { year: 'numeric', month: 'long', day: 'numeric' }
  );
  const urbanRuralLabel =
    barangay.urbanRural === 'urban' ? page.urban : page.rural;
  const landAreaSquareKilometers = hectaresToSquareKilometers(
    barangay.landAreaHectares
  ).toFixed(2);

  return (
    <section
      className="barangay-demography"
      aria-labelledby="barangay-demography-heading"
    >
      <h2 id="barangay-demography-heading">{page.demographyHeading}</h2>

      <div className="stat-card-grid barangay-stat-grid">
        <article className="stat-card barangay-stat-card">
          <UsersRound className="stat-card-icon" aria-hidden />
          <span className="stat-card-label">{page.population2024}</span>
          <strong className="stat-card-value">
            {numberFormat.format(barangay.population2024)}
          </strong>
          <StatReference href={populationSourceUrl}>
            {page.populationCardReference}
          </StatReference>
        </article>

        <article className="stat-card barangay-stat-card">
          <Ruler className="stat-card-icon" aria-hidden />
          <span className="stat-card-label">{page.landArea}</span>
          <strong className="stat-card-value">
            {landAreaSquareKilometers} km²
          </strong>
          <StatReference href={landSourceUrl}>
            {page.landAreaCardReference}
          </StatReference>
        </article>
      </div>

      <dl className="barangay-demography-list">
        <div>
          <dt>{page.censusReferenceDate}</dt>
          <dd>{censusDate}</dd>
        </div>
        <div>
          <dt>{page.urbanRural}</dt>
          <dd>{urbanRuralLabel}</dd>
        </div>
        <div>
          <dt>{page.correspondenceCode}</dt>
          <dd>{barangay.correspondenceCode}</dd>
        </div>
      </dl>

      <div className="barangay-demography-sources">
        <p className="source-attribution">{page.populationSource}</p>
        <p className="source-attribution">{page.landSource}</p>
      </div>
    </section>
  );
}
