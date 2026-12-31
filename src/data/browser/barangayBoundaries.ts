import {
  parseUbayBarangayBoundaries,
  type UbayBarangayBoundaryCollection,
} from '../../domain/barangayBoundaries';

export const UBAY_BARANGAY_BOUNDARY_DATASET = {
  path: '/geo/ubay-barangays.geojson',
  repositoryUrl: 'https://github.com/faeldon/philippines-json-maps',
  sourceFile:
    'latest/geojson/municities/medres/bgysubmuns-municity-701246000.0.01.json',
  downstreamCommit: 'c723de5be61a2445cb1494d4f8c00ec211a30601',
  sourceUrl:
    'https://github.com/faeldon/philippines-json-maps/blob/c723de5be61a2445cb1494d4f8c00ec211a30601/latest/geojson/municities/medres/bgysubmuns-municity-701246000.0.01.json',
  manifestVersion: '1.1.1',
  psgcQuarter: '2026-3q',
  psgcQuarterLabel: '3Q 2026',
  sourceRepository: 'faeldon/philippines-psgc-shapefiles',
  sourceRelease: 'v1.0.1',
  built: '2026-11-07',
  resolution: 'medres',
  resolutionLabel: '1%',
  simplification: 0.01,
  retrievedOn: '2027-01-01',
  sha256: '98b447e5b86a85e40c4d1e9e359ce8601c5f3c43b5f99389e67694acbbfb63bf',
  license:
    'Repository MIT; boundaries CC BY-IGO (NAMRIA and PSA via OCHA COD-AB)',
  licenseUrl: 'https://creativecommons.org/licenses/by/3.0/igo/legalcode',
} as const;

const BOUNDARY_TIMEOUT_MS = 10_000;

let cachedBoundaries: UbayBarangayBoundaryCollection | null = null;
let pendingBoundaries: Promise<UbayBarangayBoundaryCollection> | null = null;

export function loadUbayBarangayBoundaries(): Promise<UbayBarangayBoundaryCollection> {
  if (cachedBoundaries) return Promise.resolve(cachedBoundaries);
  if (pendingBoundaries) return pendingBoundaries;

  const request = (async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      BOUNDARY_TIMEOUT_MS
    );
    try {
      const response = await fetch(UBAY_BARANGAY_BOUNDARY_DATASET.path, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(
          `Boundary dataset request failed with status ${response.status}`
        );
      }
      const payload: unknown = await response.json();
      const parsed = parseUbayBarangayBoundaries(payload);
      cachedBoundaries = parsed;
      return parsed;
    } finally {
      window.clearTimeout(timeoutId);
      pendingBoundaries = null;
    }
  })();

  pendingBoundaries = request;
  return request;
}
