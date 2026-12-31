import { Link } from './RouteTransition';
import {
  CENSUS_REFERENCE_DATE,
  MUNICIPALITY_BARANGAY_COUNT,
  MUNICIPALITY_INCOME_CLASS,
  MUNICIPALITY_LAND_AREA_HECTARES,
  MUNICIPALITY_POPULATION_2020,
  MUNICIPALITY_POPULATION_2024,
  MUNICIPALITY_PROVINCE,
  MUNICIPALITY_REGION,
  hectaresToSquareKilometers,
  populationChange,
  populationChangePercent,
} from '../domain/barangayStats';
import { formatMessage, dateLocale } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';

const populationFormat = new Intl.NumberFormat('en-PH');
const changeFormat = new Intl.NumberFormat('en-PH', {
  signDisplay: 'always',
  maximumFractionDigits: 0,
});

function censusDate(locale: 'en' | 'ceb'): string {
  return new Date(CENSUS_REFERENCE_DATE).toLocaleDateString(
    dateLocale(locale),
    { year: 'numeric', month: 'long', day: 'numeric' }
  );
}

export default function MunicipalityOverview() {
  const { locale, messages, to } = useI18n();
  const municipality = messages.home.municipality;
  const change = populationChange(
    MUNICIPALITY_POPULATION_2020,
    MUNICIPALITY_POPULATION_2024
  );
  const changePercent = populationChangePercent(
    MUNICIPALITY_POPULATION_2020,
    MUNICIPALITY_POPULATION_2024
  );
  const landAreaSquareKilometers = hectaresToSquareKilometers(
    MUNICIPALITY_LAND_AREA_HECTARES
  );
  const previousWidth =
    (MUNICIPALITY_POPULATION_2020 / MUNICIPALITY_POPULATION_2024) * 100;

  return (
    <section className="municipality-overview page-section" aria-labelledby="municipality-overview-heading">
      <div className="section-heading">
        <div>
          <p className="section-kicker">{municipality.kicker}</p>
          <h2 id="municipality-overview-heading">{municipality.title}</h2>
        </div>
        <p className="section-lede">{municipality.description}</p>
      </div>

      <div className="stat-card-grid">
        <article className="stat-card stat-card-primary">
          <span className="stat-card-label">{municipality.populationLabel}</span>
          <strong className="stat-card-value">
            {populationFormat.format(MUNICIPALITY_POPULATION_2024)}
          </strong>
          <span className="stat-card-note">{municipality.populationNote}</span>
        </article>
        <article className="stat-card">
          <span className="stat-card-label">{municipality.barangaysLabel}</span>
          <strong className="stat-card-value">
            {MUNICIPALITY_BARANGAY_COUNT}
          </strong>
          <span className="stat-card-note">{municipality.barangaysNote}</span>
        </article>
        <article className="stat-card">
          <span className="stat-card-label">{municipality.landAreaLabel}</span>
          <strong className="stat-card-value">
            {landAreaSquareKilometers.toFixed(3)} <small>km²</small>
          </strong>
          <span className="stat-card-note">
            {MUNICIPALITY_LAND_AREA_HECTARES.toLocaleString('en-PH')} ha
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-card-label">{municipality.incomeLabel}</span>
          <strong className="stat-card-value stat-card-value-small">
            {MUNICIPALITY_INCOME_CLASS}
          </strong>
          <span className="stat-card-note">{municipality.incomeNote}</span>
        </article>
        <article className="stat-card">
          <span className="stat-card-label">{municipality.provinceLabel}</span>
          <strong className="stat-card-value stat-card-value-small">
            {MUNICIPALITY_PROVINCE}
          </strong>
          <span className="stat-card-note">{municipality.provinceNote}</span>
        </article>
        <article className="stat-card">
          <span className="stat-card-label">{municipality.regionLabel}</span>
          <strong className="stat-card-value stat-card-value-small">
            {MUNICIPALITY_REGION}
          </strong>
          <span className="stat-card-note">{municipality.regionNote}</span>
        </article>
      </div>

      <div className="municipality-overview-lower">
        <div className="population-comparison">
          <h3>{municipality.comparisonTitle}</h3>
          <div
            className="population-bars"
            role="img"
            aria-label={formatMessage(municipality.populationChartLabel, {
              current: populationFormat.format(MUNICIPALITY_POPULATION_2024),
              previous: populationFormat.format(MUNICIPALITY_POPULATION_2020),
            })}
          >
            <div className="population-bar-row">
              <span>{municipality.population2020}</span>
              <div className="population-bar">
                <span style={{ width: `${previousWidth}%` }} />
              </div>
              <strong>{populationFormat.format(MUNICIPALITY_POPULATION_2020)}</strong>
            </div>
            <div className="population-bar-row">
              <span>{municipality.population2024}</span>
              <div className="population-bar">
                <span style={{ width: '100%' }} />
              </div>
              <strong>{populationFormat.format(MUNICIPALITY_POPULATION_2024)}</strong>
            </div>
          </div>
          <p className="population-delta">
            {formatMessage(municipality.populationChange, {
              change: changeFormat.format(change),
              percent: `${changePercent.toFixed(2)}%`,
            })}
          </p>
          <p className="population-census">
            {municipality.censusDateLabel}: {censusDate(locale)}
          </p>
        </div>

        <figure className="municipality-map-figure">
          <span className="map-badge">{municipality.staticBadge}</span>
          <img
            className="municipality-map-image"
            src="/images/ubay-ppdo-base-map.jpg"
            alt={municipality.staticAlt}
            loading="lazy"
          />
          <figcaption>{municipality.staticCaption}</figcaption>
        </figure>
      </div>

      <div className="municipality-overview-footer">
        <p className="source-note">{municipality.sourceNote}</p>
        <Link className="text-link" to={to('/barangays')}>
          {municipality.viewBarangays}
        </Link>
      </div>
      <p className="municipality-only-note">{municipality.municipalityOnlyNote}</p>
    </section>
  );
}