import { useI18n } from '../i18n/useI18n';
import { formatMessage } from '../i18n/locale';
import {
  hectaresToSquareKilometers,
} from '../domain/barangayStats';
import type { Barangay } from '../domain/schemas';

export default function BarangayMap({
  barangay,
}: {
  barangay: Barangay;
}) {
  const { messages } = useI18n();
  const page = messages.barangayDetail;
  const numberFormat = new Intl.NumberFormat('en-PH');

  return (
    <section
      className="barangay-map-section"
      aria-labelledby="barangay-map-heading"
    >
      <div className="barangay-map-head">
        <div>
          <p className="section-kicker">{page.mapKicker}</p>
          <h2 id="barangay-map-heading">
            {formatMessage(page.mapTitle, { barangayName: barangay.name })}
          </h2>
        </div>
        <span className="map-badge">{messages.map.staticBadge}</span>
      </div>
      <figure className="barangay-map-figure">
        <img
          className="barangay-map-image"
          src="/images/ubay-ppdo-base-map.jpg"
          alt={formatMessage(page.mapAlt, { barangayName: barangay.name })}
          loading="lazy"
        />
        <figcaption>{page.mapCaption}</figcaption>
      </figure>
      <p className="map-note">{page.mapNote}</p>
      <div className="barangay-map-facts">
        <h3>{page.mapFactsTitle}</h3>
        <dl>
          <dt>{page.barangayName}</dt>
          <dd>{barangay.name}</dd>
          <dt>{page.psgcCode}</dt>
          <dd>{barangay.psgcCode}</dd>
          <dt>{page.correspondenceCode}</dt>
          <dd>{barangay.correspondenceCode}</dd>
          <dt>{page.population2024}</dt>
          <dd>{numberFormat.format(barangay.population2024)}</dd>
          <dt>{page.landArea}</dt>
          <dd>
            {numberFormat.format(barangay.landAreaHectares)} ha (
            {hectaresToSquareKilometers(barangay.landAreaHectares).toFixed(5)}{' '}
            km²)
          </dd>
          <dt>{page.urbanRural}</dt>
          <dd>
            {barangay.urbanRural === 'urban' ? page.urban : page.rural}
          </dd>
        </dl>
      </div>
    </section>
  );
}