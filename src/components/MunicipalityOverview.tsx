import React, { type ReactNode } from 'react';
import { Landmark, Map, Ruler, UsersRound } from 'lucide-react';
import { Link } from './RouteTransition';
import {
  MUNICIPALITY_BARANGAY_COUNT,
  MUNICIPALITY_INCOME_CLASS,
  MUNICIPALITY_LAND_AREA_SQUARE_KILOMETERS,
  MUNICIPALITY_POPULATION_2024,
} from '../domain/barangayStats';
import { useI18n } from '../i18n/useI18n';

const populationFormat = new Intl.NumberFormat('en-PH');

export default function MunicipalityOverview({
  children,
}: {
  children: ReactNode;
}) {
  const { messages, to } = useI18n();
  const municipality = messages.home.municipality;
  const statistics = [
    {
      icon: UsersRound,
      label: municipality.populationLabel,
      value: populationFormat.format(MUNICIPALITY_POPULATION_2024),
      reference: municipality.populationReference,
      source:
        'https://psa.gov.ph/classification/psgc/barangays/0701246000',
    },
    {
      icon: Map,
      label: municipality.barangaysLabel,
      value: MUNICIPALITY_BARANGAY_COUNT.toString(),
      reference: municipality.barangaysReference,
      source:
        'https://psa.gov.ph/classification/psgc/barangays/0701246000',
    },
    {
      icon: Landmark,
      label: municipality.incomeLabel,
      value: MUNICIPALITY_INCOME_CLASS,
      reference: municipality.incomeReference,
      source:
        'https://psa.gov.ph/classification/psgc/barangays/0701246000',
    },
    {
      icon: Ruler,
      label: municipality.landAreaLabel,
      value: (
        <>
          {MUNICIPALITY_LAND_AREA_SQUARE_KILOMETERS.toFixed(2)}{' '}
          <small>km²</small>
        </>
      ),
      reference: municipality.landAreaReference,
      source:
        'https://rsso07.psa.gov.ph/content/highlights-population-municipality-ubay-based-results-2020-census-population-and-housing',
    },
  ];

  return (
    <section
      className="municipality-overview page-section"
      aria-labelledby="municipality-overview-heading"
    >
      <div className="section-heading">
        <div>
          <p className="section-kicker">{municipality.kicker}</p>
          <h2 id="municipality-overview-heading">{municipality.title}</h2>
        </div>
        <p className="section-lede">{municipality.description}</p>
      </div>

      {children}

      <div className="stat-card-grid">
        {statistics.map(statistic => {
          const Icon = statistic.icon;
          const isLandArea = statistic.label === municipality.landAreaLabel;
          return (
            <React.Fragment key={statistic.label}>
              <article className="stat-card">
                <Icon className="stat-card-icon" aria-hidden />
                <span className="stat-card-label">{statistic.label}</span>
                <strong className="stat-card-value">{statistic.value}</strong>
                <a
                  className="stat-card-reference"
                  href={statistic.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {statistic.reference}
                </a>
              </article>
              {isLandArea && (
                <Link className="text-link" to={to('/barangays')}>
                  {municipality.viewBarangays}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}