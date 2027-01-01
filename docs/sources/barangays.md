# Barangays — source register

Routes: `/barangays`, `/barangays/:slug`, `/ceb/barangays`,
`/ceb/barangays/:slug`

Content: 44 published barangay records (`content/barangays/*.json`) and 44
published Punong Barangay records (`content/officials/*.json`).

| Source ID | Title | Publisher | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- | --- |
| `psa-psgc-ubay-barangays` | Philippine Standard Geographic Code (PSGC) - Barangays of Ubay, Bohol | Philippine Statistics Authority (PSA) | <https://psa.gov.ph/classification/psgc/barangays/0701246000> | 2026-12-28 | Barangay names and PSGC codes on all 44 barangay records |
| `dilg-barangay-officials-directory` | DILG Barangay Officials Directory | Department of the Interior and Local Government (DILG) | <https://dilg.gov.ph/barangay-officials-directory> | 2026-12-28 | Punong Barangay names, terms (`2023 - 2028`), and known phone numbers on 44 official records |

Notes:

- The official PSA page returned HTTP 403 during collection; all 44 PSGC codes
  were cross-checked via a PSA-derived API mirror and should be confirmed
  against the official PSA publication at the next review.
- The DILG records were collected from the maintainer-supplied export
  `official-list_07_2026-12-28.xlsx`; 11 captain phone numbers are known and 33
  remain `null` ("Not yet verified"). Both sources were human-reviewed by
  `yenprof` on 2026-12-27 (`lastReviewed: 2026-12-27T12:00:00.000Z`).

## Boundary geometry

| Source | Version / commit | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- |
| `faeldon/philippines-json-maps` | manifest `1.1.1`; PSGC `2026-3q`; commit `c723de5be61a2445cb1494d4f8c00ec211a30601` | <https://github.com/faeldon/philippines-json-maps/blob/c723de5be61a2445cb1494d4f8c00ec211a30601/latest/geojson/municities/medres/bgysubmuns-municity-701246000.0.01.json> | 2027-01-01 | Unchanged `public/geo/ubay-barangays.geojson` for all 44 interactive barangay boundary maps |
| `faeldon/philippines-psgc-shapefiles` | `v1.0.1` (built `2026-11-07`) | <https://github.com/faeldon/philippines-psgc-shapefiles> | 2027-01-01 | Upstream PSGC shapefile source named in the JSON Maps manifest |
| OCHA COD-AB Philippines | NAMRIA / PSA | <https://data.humdata.org/dataset/cod-ab-phl> | Attribution reference | Original boundary attribution (CC BY-IGO 3.0) |

Notes:

- `medres` uses 1% simplification (`0.01`). The local GeoJSON is unchanged
  from upstream (40,246 bytes; SHA-256
  `98b447e5b86a85e40c4d1e9e359ce8601c5f3c43b5f99389e67694acbbfb63bf`).
- Validation matched all 44 upstream `adm4_psgc` values to the 44 published
  barangay records by exact normalized PSGC code (parent codes Ubay
  `0701246000`, Bohol `0701200000`, Region VII `0700000000`; `geo_level: "Bgy"`;
  `geom_src: "source"`). Features: 43 Polygon, 1 MultiPolygon (Fatima), 45
  rings, 686 positions, no holes.
- These outlines are simplified geographic context, not official survey
  boundaries or land-area measurements. Rounded upstream `area_km2` values are
  not displayed; barangay land area continues to use the PPDO record values.
- Barangay detail cards show the latest available population (2024 POPCEN) only.
  PPDO land-area values are converted from hectares to km² and rounded to two
  decimal places for display; historical population values remain in records.
- Map tiles use OpenStreetMap contributors; attribution and links appear in
  the map control and caption. The legacy
  `public/images/ubay-ppdo-base-map.jpg` file is saved HTML (a 404 page), not a
  real image, and is no longer referenced. Cebuano map interface strings remain
  unreviewed draft copy.
