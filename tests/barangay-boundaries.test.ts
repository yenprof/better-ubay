import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BOHOL_PROVINCE_PSGC,
  REGION_VII_PSGC,
  UBAY_MUNICIPALITY_PSGC,
  findUbayBarangayBoundary,
  normalizePsgcCode,
  parseUbayBarangayBoundaries,
} from '../src/domain/barangayBoundaries';
import { UBAY_BARANGAY_BOUNDARY_DATASET } from '../src/data/browser/barangayBoundaries';
import { loadBarangays } from '../src/data/loaders';

async function loadBoundaryDataset() {
  const text = await readFile(
    join(process.cwd(), 'public/geo/ubay-barangays.geojson'),
    'utf8'
  );
  return parseUbayBarangayBoundaries(JSON.parse(text) as unknown);
}

describe('barangay boundary dataset', () => {
  it('normalizes 10-digit string and numeric PSGC codes', () => {
    expect(normalizePsgcCode('0701246001')).toBe('0701246001');
    expect(normalizePsgcCode('701246001')).toBe('0701246001');
    expect(normalizePsgcCode(701246001)).toBe('0701246001');
    expect(normalizePsgcCode('701200000')).toBe(BOHOL_PROVINCE_PSGC);
    expect(normalizePsgcCode(700000000)).toBe(REGION_VII_PSGC);
    expect(() => normalizePsgcCode('not-a-code')).toThrow();
    expect(() => normalizePsgcCode(12.5)).toThrow();
  });

  it('contains the exact upstream derived dataset and metadata', async () => {
    const bytes = await readFile(
      join(process.cwd(), 'public/geo/ubay-barangays.geojson')
    );
    expect(bytes.byteLength).toBe(40_246);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(
      UBAY_BARANGAY_BOUNDARY_DATASET.sha256
    );
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.manifestVersion).toBe('1.1.1');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.psgcQuarter).toBe('2026-3q');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.sourceRelease).toBe('v1.0.1');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.resolution).toBe('medres');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.simplification).toBe(0.01);
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.downstreamCommit).toBe(
      'c723de5be61a2445cb1494d4f8c00ec211a30601'
    );
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.sourceUrl).toContain(
      UBAY_BARANGAY_BOUNDARY_DATASET.downstreamCommit
    );
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.license).toContain('CC BY-IGO');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.license).toContain('NAMRIA');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.license).toContain('PSA');
    expect(UBAY_BARANGAY_BOUNDARY_DATASET.licenseUrl).toContain(
      'creativecommons.org'
    );
  });

  it('contains valid WGS84 polygon geometry for all 44 boundaries', async () => {
    const collection = await loadBoundaryDataset();
    let polygonCount = 0;
    let multiPolygonCount = 0;
    let ringCount = 0;
    let vertexCount = 0;
    let minLongitude = Infinity;
    let maxLongitude = -Infinity;
    let minLatitude = Infinity;
    let maxLatitude = -Infinity;

    for (const feature of collection.features) {
      const polygons =
        feature.geometry.type === 'Polygon'
          ? [feature.geometry.coordinates]
          : feature.geometry.coordinates;
      if (feature.geometry.type === 'Polygon') polygonCount += 1;
      else multiPolygonCount += 1;

      for (const polygon of polygons) {
        for (const ring of polygon) {
          ringCount += 1;
          for (const position of ring) {
            vertexCount += 1;
            minLongitude = Math.min(minLongitude, position[0]);
            maxLongitude = Math.max(maxLongitude, position[0]);
            minLatitude = Math.min(minLatitude, position[1]);
            maxLatitude = Math.max(maxLatitude, position[1]);
          }
        }
      }
    }

    expect(polygonCount).toBe(43);
    expect(multiPolygonCount).toBe(1);
    expect(ringCount).toBe(45);
    expect(vertexCount).toBe(686);
    expect(minLongitude).toBeGreaterThan(124.3);
    expect(maxLongitude).toBeLessThan(124.6);
    expect(minLatitude).toBeGreaterThan(9.85);
    expect(maxLatitude).toBeLessThan(10.15);
  });

  it('matches all 44 published Ubay barangays by exact PSGC code', async () => {
    const collection = await loadBoundaryDataset();
    const barangays = (await loadBarangays()).filter(
      barangay => barangay.status === 'published'
    );

    expect(collection.features).toHaveLength(44);
    expect(barangays).toHaveLength(44);

    for (const barangay of barangays) {
      const feature = findUbayBarangayBoundary(
        collection,
        barangay.psgcCode
      );
      expect(feature, barangay.name).not.toBeNull();
      if (!feature) continue;
      expect(feature.properties.adm4_psgc).toBe(barangay.psgcCode);
      expect(feature.properties.adm4_en.toLowerCase()).toBe(
        barangay.name.toLowerCase()
      );
      expect(feature.properties.adm3_psgc).toBe(UBAY_MUNICIPALITY_PSGC);
      expect(feature.properties.adm2_psgc).toBe(BOHOL_PROVINCE_PSGC);
      expect(feature.properties.adm1_psgc).toBe(REGION_VII_PSGC);
      expect(feature.properties.geo_level).toBe('Bgy');
      expect(feature.properties.geom_src).toBe('source');
    }

    const matchedCodes = new Set(
      collection.features.map(feature => feature.properties.adm4_psgc)
    );
    expect(matchedCodes.size).toBe(44);
    expect(
      collection.features.every(feature =>
        feature.properties.adm4_psgc.startsWith('0701246')
      )
    ).toBe(true);
  });

  it('looks up a normalized numeric code without relying on names', async () => {
    const collection = await loadBoundaryDataset();
    expect(
      findUbayBarangayBoundary(collection, '701246034')?.properties.adm4_en
    ).toBe('Poblacion');
    expect(findUbayBarangayBoundary(collection, '0701246999')).toBeNull();
  });

  it('rejects features outside Ubay, Bohol, or Region VII', async () => {
    const collection = await loadBoundaryDataset();

    function datasetWith(
      overrides: Partial<
        (typeof collection.features)[number]['properties']
      >
    ): unknown {
      const feature = collection.features[0];
      return {
        type: 'FeatureCollection',
        features: [
          {
            ...feature,
            properties: { ...feature.properties, ...overrides },
          },
        ],
      };
    }

    expect(() =>
      parseUbayBarangayBoundaries(datasetWith({ adm3_psgc: '0701247000' }))
    ).toThrow(/outside Ubay/);
    expect(() =>
      parseUbayBarangayBoundaries(datasetWith({ adm2_psgc: '0701300000' }))
    ).toThrow(/outside Bohol/);
    expect(() =>
      parseUbayBarangayBoundaries(datasetWith({ adm1_psgc: '0800000000' }))
    ).toThrow(/outside PSGC Region VII/);
    expect(() =>
      parseUbayBarangayBoundaries(datasetWith({ geo_level: 'Mun' }))
    ).toThrow(/not a barangay/);
    expect(() =>
      parseUbayBarangayBoundaries(datasetWith({ geom_src: 'derived' }))
    ).toThrow(/direct source geometry/);
  });

  it('rejects duplicate PSGC codes', async () => {
    const collection = await loadBoundaryDataset();
    const feature = collection.features[0];
    expect(() =>
      parseUbayBarangayBoundaries({
        type: 'FeatureCollection',
        features: [feature, feature],
      })
    ).toThrow(/duplicates barangay PSGC/);
  });

  it('rejects unclosed, empty, or malformed geometry', async () => {
    const collection = await loadBoundaryDataset();
    const feature = collection.features[0];
    if (feature.geometry.type !== 'Polygon') {
      throw new Error('Expected a Polygon fixture');
    }
    const unclosed = feature.geometry.coordinates.map((ring, index) =>
      index === 0 ? ring.slice(0, -1) : ring
    );

    function datasetWithRing(ring: number[][]): unknown {
      return {
        type: 'FeatureCollection',
        features: [
          {
            ...feature,
            geometry: {
              ...feature.geometry,
              coordinates: [ring],
            },
          },
        ],
      };
    }

    expect(() =>
      parseUbayBarangayBoundaries({
        type: 'FeatureCollection',
        features: [
          {
            ...feature,
            geometry: { ...feature.geometry, coordinates: unclosed },
          },
        ],
      })
    ).toThrow(/invalid Polygon coordinates/);

    expect(() =>
      parseUbayBarangayBoundaries(
        datasetWithRing([
          [124.4, 9.9],
          [124.4, 9.9],
          [124.5, 10.0],
          [124.4, 9.9],
        ])
      )
    ).toThrow(/invalid Polygon coordinates/);

    expect(() =>
      parseUbayBarangayBoundaries(
        datasetWithRing([
          [124.4, 9.9],
          [124.5, 9.9],
          [124.45, 9.9],
          [124.4, 9.9],
        ])
      )
    ).toThrow(/invalid Polygon coordinates/);

    expect(() =>
      parseUbayBarangayBoundaries(
        datasetWithRing([
          [124.4, 9.9],
          [124.44, 9.94],
          [124.44, 9.9],
          [124.42, 9.93],
          [124.4, 9.9],
        ])
      )
    ).toThrow(/invalid Polygon coordinates/);

    expect(() =>
      parseUbayBarangayBoundaries(
        datasetWithRing([
          [181, 9.9],
          [124.5, 9.9],
          [124.5, 10.0],
          [181, 9.9],
        ])
      )
    ).toThrow(/invalid Polygon coordinates/);
  });
});
