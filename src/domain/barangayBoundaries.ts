import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
  Position,
} from 'geojson';

export const UBAY_MUNICIPALITY_PSGC = '0701246000';
export const BOHOL_PROVINCE_PSGC = '0701200000';
export const REGION_VII_PSGC = '0700000000';

export interface UbayBarangayBoundaryProperties {
  adm1_psgc: string;
  adm2_psgc: string;
  adm3_psgc: string;
  adm4_psgc: string;
  adm4_en: string;
  geo_level: 'Bgy';
  geom_src: string;
}

export type UbayBarangayBoundaryGeometry = Polygon | MultiPolygon;
export type UbayBarangayBoundaryFeature = Feature<
  UbayBarangayBoundaryGeometry,
  UbayBarangayBoundaryProperties
>;
export type UbayBarangayBoundaryCollection = FeatureCollection<
  UbayBarangayBoundaryGeometry,
  UbayBarangayBoundaryProperties
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPosition(value: unknown): value is Position {
  if (!Array.isArray(value) || value.length < 2) return false;
  const longitude = value[0];
  const latitude = value[1];
  return (
    typeof longitude === 'number' &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90
  );
}

function signedRingArea(ring: Position[]): number {
  let area = 0;
  for (let index = 0; index < ring.length - 1; index += 1) {
    const current = ring[index];
    const next = ring[index + 1];
    area += current[0] * next[1] - next[0] * current[1];
  }
  return area / 2;
}

function orientation(a: Position, b: Position, c: Position): number {
  return (
    (b[0] - a[0]) * (c[1] - a[1]) -
    (b[1] - a[1]) * (c[0] - a[0])
  );
}

function pointOnSegment(a: Position, b: Position, point: Position): boolean {
  return (
    point[0] >= Math.min(a[0], b[0]) &&
    point[0] <= Math.max(a[0], b[0]) &&
    point[1] >= Math.min(a[1], b[1]) &&
    point[1] <= Math.max(a[1], b[1])
  );
}

function segmentsIntersect(
  firstStart: Position,
  firstEnd: Position,
  secondStart: Position,
  secondEnd: Position
): boolean {
  const firstOrientation = orientation(firstStart, firstEnd, secondStart);
  const secondOrientation = orientation(firstStart, firstEnd, secondEnd);
  const thirdOrientation = orientation(secondStart, secondEnd, firstStart);
  const fourthOrientation = orientation(secondStart, secondEnd, firstEnd);

  if (
    ((firstOrientation > 0 && secondOrientation < 0) ||
      (firstOrientation < 0 && secondOrientation > 0)) &&
    ((thirdOrientation > 0 && fourthOrientation < 0) ||
      (thirdOrientation < 0 && fourthOrientation > 0))
  ) {
    return true;
  }

  return (
    (firstOrientation === 0 &&
      pointOnSegment(firstStart, firstEnd, secondStart)) ||
    (secondOrientation === 0 &&
      pointOnSegment(firstStart, firstEnd, secondEnd)) ||
    (thirdOrientation === 0 &&
      pointOnSegment(secondStart, secondEnd, firstStart)) ||
    (fourthOrientation === 0 &&
      pointOnSegment(secondStart, secondEnd, firstEnd))
  );
}

function isLinearRing(value: unknown): value is Position[] {
  if (!Array.isArray(value) || value.length < 4) return false;
  if (!value.every(isPosition)) return false;
  const first = value[0];
  const last = value[value.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) return false;

  for (let index = 1; index < value.length; index += 1) {
    const previous = value[index - 1];
    const current = value[index];
    if (previous[0] === current[0] && previous[1] === current[1]) {
      return false;
    }
  }
  if (Math.abs(signedRingArea(value)) < 1e-15) return false;

  const edgeCount = value.length - 1;
  for (let firstEdge = 0; firstEdge < edgeCount; firstEdge += 1) {
    for (
      let secondEdge = firstEdge + 1;
      secondEdge < edgeCount;
      secondEdge += 1
    ) {
      const adjacent =
        secondEdge === firstEdge + 1 ||
        (firstEdge === 0 && secondEdge === edgeCount - 1);
      if (adjacent) continue;
      if (
        segmentsIntersect(
          value[firstEdge],
          value[firstEdge + 1],
          value[secondEdge],
          value[secondEdge + 1]
        )
      ) {
        return false;
      }
    }
  }
  return true;
}

function isPolygonCoordinates(value: unknown): value is Position[][] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(isLinearRing)
  );
}

function isMultiPolygonCoordinates(value: unknown): value is Position[][][] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(isPolygonCoordinates)
  );
}

export function normalizePsgcCode(value: unknown): string {
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new Error('Invalid PSGC code: expected a number or numeric string');
  }
  const raw = typeof value === 'number' ? String(value) : value.trim();
  if (!/^\d{1,10}$/.test(raw)) {
    throw new Error(`Invalid PSGC code: ${raw}`);
  }
  return raw.padStart(10, '0');
}

function parseGeometry(
  value: unknown,
  label: string
): UbayBarangayBoundaryGeometry {
  if (!isRecord(value)) {
    throw new Error(`${label} is missing a geometry object`);
  }
  if (value.type === 'Polygon') {
    if (!isPolygonCoordinates(value.coordinates)) {
      throw new Error(`${label} has invalid Polygon coordinates`);
    }
    return { type: 'Polygon', coordinates: value.coordinates };
  }
  if (value.type === 'MultiPolygon') {
    if (!isMultiPolygonCoordinates(value.coordinates)) {
      throw new Error(`${label} has invalid MultiPolygon coordinates`);
    }
    return { type: 'MultiPolygon', coordinates: value.coordinates };
  }
  throw new Error(`${label} uses unsupported geometry type`);
}

function parseProperties(
  value: unknown,
  label: string
): UbayBarangayBoundaryProperties {
  if (!isRecord(value)) {
    throw new Error(`${label} is missing properties`);
  }

  const adm1 = normalizePsgcCode(value.adm1_psgc);
  const adm2 = normalizePsgcCode(value.adm2_psgc);
  const adm3 = normalizePsgcCode(value.adm3_psgc);
  const adm4 = normalizePsgcCode(value.adm4_psgc);

  if (adm1 !== REGION_VII_PSGC) {
    throw new Error(`${label} is outside PSGC Region VII (${REGION_VII_PSGC})`);
  }
  if (adm2 !== BOHOL_PROVINCE_PSGC) {
    throw new Error(`${label} is outside Bohol (${BOHOL_PROVINCE_PSGC})`);
  }
  if (adm3 !== UBAY_MUNICIPALITY_PSGC) {
    throw new Error(`${label} is outside Ubay (${UBAY_MUNICIPALITY_PSGC})`);
  }
  if (
    adm4 === UBAY_MUNICIPALITY_PSGC ||
    !adm4.startsWith('0701246')
  ) {
    throw new Error(`${label} does not carry a Ubay barangay PSGC code`);
  }
  if (value.geo_level !== 'Bgy') {
    throw new Error(`${label} is not a barangay feature`);
  }
  if (value.geom_src !== 'source') {
    throw new Error(`${label} is missing direct source geometry metadata`);
  }
  if (typeof value.adm4_en !== 'string' || value.adm4_en.trim() === '') {
    throw new Error(`${label} is missing a barangay name`);
  }

  return {
    adm1_psgc: adm1,
    adm2_psgc: adm2,
    adm3_psgc: adm3,
    adm4_psgc: adm4,
    adm4_en: value.adm4_en.trim(),
    geo_level: 'Bgy',
    geom_src: value.geom_src.trim(),
  };
}

export function parseUbayBarangayBoundaries(
  raw: unknown
): UbayBarangayBoundaryCollection {
  if (
    !isRecord(raw) ||
    raw.type !== 'FeatureCollection' ||
    !Array.isArray(raw.features)
  ) {
    throw new Error('Boundary dataset is not a GeoJSON FeatureCollection');
  }
  if (raw.features.length === 0) {
    throw new Error('Boundary dataset has no features');
  }

  const seenPsgcCodes = new Set<string>();
  const features = raw.features.map((rawFeature, index) => {
    const label = `Boundary feature ${index + 1}`;
    if (!isRecord(rawFeature) || rawFeature.type !== 'Feature') {
      throw new Error(`${label} is not a GeoJSON Feature`);
    }
    const properties = parseProperties(rawFeature.properties, label);
    if (seenPsgcCodes.has(properties.adm4_psgc)) {
      throw new Error(
        `${label} duplicates barangay PSGC ${properties.adm4_psgc}`
      );
    }
    seenPsgcCodes.add(properties.adm4_psgc);
    const geometry = parseGeometry(rawFeature.geometry, label);
    const feature: UbayBarangayBoundaryFeature = {
      type: 'Feature',
      properties,
      geometry,
    };
    if (
      typeof rawFeature.id === 'string' ||
      typeof rawFeature.id === 'number'
    ) {
      feature.id = rawFeature.id;
    }
    return feature;
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}

export function findUbayBarangayBoundary(
  collection: UbayBarangayBoundaryCollection,
  psgcCode: string
): UbayBarangayBoundaryFeature | null {
  const normalized = normalizePsgcCode(psgcCode);
  return (
    collection.features.find(
      feature => feature.properties.adm4_psgc === normalized
    ) ?? null
  );
}
