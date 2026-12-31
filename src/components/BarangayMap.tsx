import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import { formatMessage } from '../i18n/locale';
import {
  findUbayBarangayBoundary,
  type UbayBarangayBoundaryCollection,
} from '../domain/barangayBoundaries';
import {
  loadUbayBarangayBoundaries,
  UBAY_BARANGAY_BOUNDARY_DATASET,
} from '../data/browser/barangayBoundaries';
import type { Barangay } from '../domain/schemas';

const loadBoundaryMapModule = () => import('./BarangayBoundaryMap');
const BarangayBoundaryMap = lazy(loadBoundaryMapModule);

export default function BarangayMap({ barangay }: { barangay: Barangay }) {
  const { messages } = useI18n();
  const page = messages.barangayDetail;
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const [boundaries, setBoundaries] =
    useState<UbayBarangayBoundaryCollection | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const mapFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = mapFrameRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timeoutId = window.setTimeout(() => setShouldLoadMap(true), 0);
      return () => window.clearTimeout(timeoutId);
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          setShouldLoadMap(true);
        }
      },
      { rootMargin: '100px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoadMap) return;
    let cancelled = false;
    void loadBoundaryMapModule().catch(() => {
      if (!cancelled) setLoadFailed(true);
    });
    loadUbayBarangayBoundaries()
      .then(collection => {
        if (!cancelled) setBoundaries(collection);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [shouldLoadMap]);

  const selectedFeature = boundaries
    ? findUbayBarangayBoundary(boundaries, barangay.psgcCode)
    : null;
  const geometryUnavailable = boundaries !== null && selectedFeature === null;
  const showFallback = loadFailed || geometryUnavailable;
  const captionParams = {
    psgcQuarter: UBAY_BARANGAY_BOUNDARY_DATASET.psgcQuarterLabel,
    resolution: UBAY_BARANGAY_BOUNDARY_DATASET.resolutionLabel,
  };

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
        <span className="map-badge">{page.mapBadge}</span>
      </div>
      <figure className="barangay-map-figure">
        <div className="barangay-map-frame" ref={mapFrameRef}>
          {!showFallback && (
            <div className="barangay-map-label">
              <span>{page.mapSelectedLabel}</span>
              <strong>{barangay.name}</strong>
            </div>
          )}
          {shouldLoadMap && boundaries && selectedFeature && !showFallback ? (
            <Suspense
              fallback={
                <div className="barangay-map-loading" role="status">
                  {page.mapLoading}
                </div>
              }
            >
              <BarangayBoundaryMap
                collection={boundaries}
                selectedFeature={selectedFeature}
                ariaLabel={formatMessage(page.mapAriaLabel, {
                  barangayName: barangay.name,
                })}
              />
            </Suspense>
          ) : showFallback ? (
            <div className="barangay-map-fallback">
              <p className="barangay-map-fallback-note" role="status">
                {geometryUnavailable
                  ? formatMessage(page.mapGeometryUnavailable, {
                      barangayName: barangay.name,
                    })
                  : formatMessage(page.mapFallbackNotice, {
                      barangayName: barangay.name,
                    })}
              </p>
            </div>
          ) : (
            <div className="barangay-map-loading" role="status">
              {page.mapLoading}
            </div>
          )}
        </div>
        <figcaption className="barangay-map-caption">
          {showFallback ? (
            <p>{page.mapFallbackCaption}</p>
          ) : (
            <>
              <div
                className="barangay-map-legend"
                role="group"
                aria-label={page.mapLegendLabel}
              >
                <span>
                  <i
                    className="barangay-map-swatch barangay-map-swatch-selected"
                    aria-hidden="true"
                  />
                  {page.mapLegendSelected}
                </span>
                <span>
                  <i
                    className="barangay-map-swatch barangay-map-swatch-neighbor"
                    aria-hidden="true"
                  />
                  {page.mapLegendNeighbor}
                </span>
              </div>
              <p>{formatMessage(page.mapCaption, captionParams)}</p>
              <p className="barangay-map-attribution">
                {page.mapAttributionBoundaries}{' '}
                <a
                  href={UBAY_BARANGAY_BOUNDARY_DATASET.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  philippines-json-maps
                </a>
                {' · '}
                <a
                  href="https://data.humdata.org/dataset/cod-ab-phl"
                  target="_blank"
                  rel="noreferrer"
                >
                  OCHA COD-AB
                </a>
                {' · '}
                {page.mapAttributionTiles}{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStreetMap
                </a>
              </p>
            </>
          )}
        </figcaption>
      </figure>
      <p className="map-note">{page.mapNote}</p>
    </section>
  );
}
