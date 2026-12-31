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


export default function BarangayDemography({
  barangay,
}: {
  barangay: Barangay;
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

  return (
    <section className="service-detail-section barangay-demography">
      <h2>{page.demographyHeading}</h2>
      <dl className="barangay-demography-list">
        <dt>{page.population2024}</dt>
        <dd>{numberFormat.format(barangay.population2024)}</dd>
        <dt>{page.population2020}</dt>
        <dd>{numberFormat.format(barangay.population2020)}</dd>
        <dt>{page.populationChange}</dt>
        <dd>
          {formatSignedNumber(locale, change)} (
          {formatPercent(locale, percent)})
        </dd>
        <dt>{page.censusReferenceDate}</dt>
        <dd>{censusDate}</dd>
        <dt>{page.urbanRural}</dt>
        <dd>{urbanRuralLabel}</dd>
        <dt>{page.correspondenceCode}</dt>
        <dd>{barangay.correspondenceCode}</dd>
        <dt>{page.landArea}</dt>
        <dd>
          {numberFormat.format(barangay.landAreaHectares)} ha (
          {hectaresToSquareKilometers(barangay.landAreaHectares).toFixed(5)}{' '}
          km²)
        </dd>
      </dl>
      <p className="source-attribution">{page.populationSource}</p>
      <p className="source-attribution">{page.landSource}</p>
    </section>
  );
}