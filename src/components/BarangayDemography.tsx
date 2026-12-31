import type { ReactNode } from 'react';
import { Ruler, TrendingUp, Users, UsersRound } from 'lucide-react';
import { dateLocale } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';
import {
  CENSUS_REFERENCE_DATE,
  hectaresToSquareKilometers,
  populationChange,
  populationChangePercent,
} from '../domain/barangayStats';
import type { Barangay } from '../domain/schemas';

function formatSignedNumber(locale: string, value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString(locale)}`;
}

function formatPercent(locale: string, value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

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
  const change = populationChange(
    barangay.population2020,
    barangay.population2024
  );
  const percent = populationChangePercent(
    barangay.population2020,
    barangay.population2024
  );
  const censusDate = new Date(CENSUS_REFERENCE_DATE).toLocaleDateString(
    dateLocale(locale),
    { year: 'numeric', month: 'long', day: 'numeric' }
  );
  const urbanRuralLabel =
    barangay.urbanRural === 'urban' ? page.urban : page.rural;
  const landAreaSquareKilometers = hectaresToSquareKilometers(
    barangay.landAreaHectares
  ).toFixed(5);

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
          <Users className="stat-card-icon" aria-hidden />
          <span className="stat-card-label">{page.population2020}</span>
          <strong className="stat-card-value">
            {numberFormat.format(barangay.population2020)}
          </strong>
          <StatReference href={null}>
            {page.population2020CardReference}
          </StatReference>
        </article>

        <article className="stat-card barangay-stat-card">
          <TrendingUp className="stat-card-icon" aria-hidden />
          <span className="stat-card-label">{page.populationChange}</span>
          <strong className="stat-card-value">
            {formatSignedNumber(locale, change)}
          </strong>
          <span className="stat-card-note">
            {formatPercent(locale, percent)}
          </span>
          <StatReference href={null}>
            {page.populationChangeCardReference}
          </StatReference>
        </article>

        <article className="stat-card barangay-stat-card">
          <Ruler className="stat-card-icon" aria-hidden />
          <span className="stat-card-label">{page.landArea}</span>
          <strong className="stat-card-value">
            {numberFormat.format(barangay.landAreaHectares)}{' '}
            <small>ha</small>
          </strong>
          <span className="stat-card-note">
            {landAreaSquareKilometers} km²
          </span>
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
