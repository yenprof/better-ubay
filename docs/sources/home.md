# Home — source register

Routes: `/`, `/ceb`

## Ubay at a Glance

- **Population (82,179, 2024 POPCEN), barangay count (44), and income class (1st)** — [PSA PSGC profile for Ubay](https://psa.gov.ph/classification/psgc/barangays/0701246000), page updated 2025-07-31; checked 2027-01-01. The indexed official page reports 82,179 for 2024 POPCEN, 44 barangays as of 2025-07-31, and income class 1st. Direct page fetch returned HTTP 403.
- **Municipal land area (approximately 335.06 km²)** — [PSA Central Visayas highlights for Ubay](https://rsso07.psa.gov.ph/content/highlights-population-municipality-ubay-based-results-2020-census-population-and-housing), published 2022-10-04; checked 2027-01-01. The report says land areas are based on the 2013 Masterlist of Land Areas provided by the Land Management Bureau to PSA; this reference is used only for land area, not as a population statistic. Direct page fetch returned HTTP 403.
- The previous 25,306.331-hectare value came from a PPDO land-classification reference and conflicts with PSA's approximately 335.06 km² municipal-area figure. It is not presented as Ubay's total land area; reconcile the differing scopes with the source publishers before any future precision update.
- Values are centralized in [`barangayStats.ts`](../../src/domain/barangayStats.ts) and linked from the overview. The listed figures have source references, but Cebuano labels/copy remain unreviewed until maintainer approval.
- The homepage map uses the same PSGC-matched boundary dataset and interactive map component as barangay detail pages; provenance and limitations are documented in [`barangays.md`](./barangays.md#boundary-geometry).
