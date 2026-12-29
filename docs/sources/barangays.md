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
