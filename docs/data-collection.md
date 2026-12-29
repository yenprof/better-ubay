# Data collection

Missing or unverified civic facts. Add a source, then have a human review before publishing.

## Homepage fact strip

- No source-backed municipal facts have been selected for the homepage yet. Keep the strip at "Not yet verified" until the maintainer supplies values and source links and a human review is complete.

## Barangays

- **44 published barangay records** under `content/barangays/` and **44 published Punong Barangay records** under `content/officials/`, human-reviewed by `yenprof` on `2026-12-27T12:00:00.000Z` with `verification: "official"`.
- Barangay names and PSGC codes cite `psa-psgc-ubay-barangays` ([PSA PSGC barangays of Ubay](https://psa.gov.ph/classification/psgc/barangays/0701246000), retrieved 2026-12-28). The official PSA page returned HTTP 403 during collection; all 44 codes were cross-checked through a PSA-derived API mirror (`https://psgc.billyjamesramos.com/api/v1/barangays?cityMunicipality=0701246000&limit=100`). Confirm against the official PSA publication before the next review.
- Punong Barangay names, term labels, and known phone numbers cite `dilg-barangay-officials-directory` ([DILG Barangay Officials Directory](https://dilg.gov.ph/barangay-officials-directory), retrieved 2026-12-28) using the maintainer-supplied export `official-list_07_2026-12-28.xlsx` (44 Ubay Punong Barangay rows; not committed to the repository). Only Punong Barangay rows are recorded; term-in-position data (`1ST`/`2ND`/`3RD`) and all non-captain rows were excluded. The export's `BARANGAY TEL NO.` column contains distinct per-official contact values despite its header: 11 captain rows have valid 11-digit numbers (formatted `09XX XXX XXXX`) and 33 are blank, `0`, or `N/A` and stored as `phone: null` (shown as "Not yet verified"). Non-captain phone numbers were excluded.
- Names keep source spellings (`Amora, Franciso Boybanting`; `Sarabosing, Benjamen Jr. Boybanting`) and terms show only the first-to-last year text (`2023 - 2028`). Captains set `officeId: null`, `barangayId`, `phone` (11 known, 33 null), `termStart: null`, `termEnd: null`, `termText: "2023 - 2028"`, and `holdover: true`.
- Cebuano interface copy, including the captain, phone, and term labels added on 2026-12-28, was approved by the maintainer on 2026-12-29 (`cebCopyReview`: `reviewed`, `reviewedBy: "@yenprof"`, `reviewedAt: "2026-12-29"`). New Cebuano strings added later require review again.

## Municipal officials

- **15 municipal records** under `content/officials/` (**12 published**, **3 archived**), human-reviewed by `yenprof` (prior records `2026-12-28T10:44:03.000Z`; three additions `2026-12-29T12:00:00.000Z`) with `verification: "community-verified"`; all use `barangayId: null`, `phone: null`, and `termText: null`.
- The original 12 municipal records cite [DILG Bohol Province LGUs directory](https://dilgbohol.com/LGUs) (`dilg-bohol-lgus`) and `ubay-2026-succession-confirmation`. The 3 additions cite the link-less maintainer-supplied roster source `ubay-2026-sb-roster`; no external roster links were added. Both maintainer sources are hidden from `/government` display.
- Succession recorded using `status: "archived"` and `supersededBy`:
  - `Reyes, Violeta Diangco` (`Mayor`, `2025-06-30` to `2026-06-22`, passed away June 22, 2026; original term until `2028-06-30`) — archived, superseded by `mayor-constantino-henson-reyes`.
  - `Reyes, Constantino Henson` (`Vice Mayor`, `2025-06-30` to `2026-07-06`) — archived, superseded by `mayor-constantino-henson-reyes`; active `Mayor` (`2026-07-06` to `2028-06-30`).
  - `Fuentes, Kim Geronimo Boyles` (`SB Member`, first-ranked councilor, `2025-06-30` to `2026-07-06`) — archived, superseded by `vice-mayor-kim-geronimo-boyles-fuentes`; active `Vice Mayor` (`2026-07-06` to `2028-06-30`).
  - Remaining 7 `SB Member` records (`Delima, Daniel II Rodriguez`; `Entero, Vincent Maximillian Tulang`; `Gavas, Facundo Jr Dela Peña`; `Tanjay, Efren Sumalinog`; `Besas, Isidore Gaciola`; `Revilla, Glaiza Mae Atuel`; `Atup, Galicano Escolano`) — active (`2025-06-30` to `2028-06-30`).
  - `Diangco, Mansueto` (`SB Member`, appointed `2026-07-23` to fill the seat vacated by Fuentes, term to `2028-06-30`) — active, published from the maintainer-supplied December 2026 roster.
- Ex-officio members added from the maintainer-supplied December 2026 roster: `Valleser, Renildo Mendez` (`Association of Barangay Councils (ABC) President`) and `Nebria, John Phillip S.` (`Municipal Federation of Sangguniang Kabataan President`). Both have `termStart: null` and `termEnd: null` (`Not yet verified`); Valleser also remains the Punong Barangay record for Bay-ang.
- Spelling resolved: `feature-prompts.md` was updated to match the maintainer's verbatim copy (`Tanjay, Efren Sumalinog`, replacing `Sumalingon`).
- `officeId` remains `null` on all official records until municipal offices are added in P2.
- `Chairmanship` values for all 8 active regular Sangguniang Bayan Members and both ex-officio members remain unverified (`Not yet verified` on `/government`), per maintainer instruction even where the supplied roster lists committee assignments; collect verified official sources before updating.
- Extra roster details (Fuentes' presiding officer role and previous assignments, nicknames, representation/legal basis, standing committee list, and verification labels) are not published.
- Optional direct URL follow-up: Bohol Island News and The Bohol Tribune reported Mayor Violeta Diangco-Reyes's passing on June 22, 2026; add a direct official/news URL to `ubay-2026-succession-confirmation` if desired, especially for the exact July 6, 2026 oath/assumption date.

## Transparency documents

- Two **draft** LGU document records await human review/publishing (`reviewedBy: null`, `lastReviewed: null`, `verification: "unverified"`, `status: "draft"`): `ubay-citizens-charter` (Citizen's Charter, Revised 2023 Edition, Municipal Ordinance No. 07, Series of 2024, adopted 2024-04-03; 175 pp; 8,401,348 bytes) and `ubay-revenue-code-2022` (2022 Revised Local Revenue Code, Municipal Ordinance No. 13, Series of 2022, enacted 2022-11-02; 105 pp; 2,400,555 bytes). Their sources are `lgu-ubay-citizens-charter` and `lgu-ubay-revenue-code-2022`; unknown fields (`fiscalYear`, `officeId`) remain `null`. Source PDFs were supplied in the maintainer's downloads folder; unchanged copies live in `public/documents/` and are not covered by the project MIT license. Both are publicly listed on `/transparency` and prerendered as unverified draft records (`Not yet verified` card label, `Verification status: unverified`, review fields `Not yet verified`) so the maintainer can review them live; only a human changes review metadata or publishes them.
- The revenue code's effective date (2023-01-01 per the supplied task context) is not stored in the schema or displayed; confirm it against the document during human review before publishing.

## National hotlines

- 911 is listed as the National Emergency Hotline by the [Philippine Government eHotlines directory](https://ehotlines.e.gov.ph/). A second human review is still required before recording review metadata.
- 8888 is identified as the Citizens' Complaint Hotline in [Presidential Communications Office coverage](https://pco.gov.ph/news_releases/govt-launches-emergency-complaints-hotlines/) and referenced by the [Philippine Information Agency](https://pia.gov.ph/news/arta-urges-citizens-to-assert-right-to-timely-transparent-government-services/). A second human review is still required before recording review metadata.
- The [Philippine Red Cross Emergency Response Unit](https://redcross.org.ph/emergency-response-unit/) lists 143 as its emergency hotline. Human review is still required before adding it to the site.

## Ubay emergency contacts

- Published Ubay local contacts for MDRRMO, TaRSIER 117, PNP, Coast Guard, Fire Station, BOHECO II, UWASCO, PPA, RHU I, and RHU II are sourced from the supplied Municipality of Ubay emergency hotline directory and human-reviewed by `yenprof` on 2026-12-28. Continue to re-review them every 180 days.
- The [Municipality of Ubay emergency hotline post](https://www.facebook.com/municipalityofubay/posts/emergency-hotline-lgu-ubayin-times-of-emergency-help-is-just-one-call-awaykeep-t/1259382829555497/) has a hotline graphic covering MDRRMO, TaRSIER 117, PNP, Coast Guard, BFP, BOHECO II, UWASCO, PPA, and both RHUs. The graphic conflicts with the user-supplied PNP number; confirm with the current PNP source before publishing any police contact.
- A user-provided hotline image lists UWASCO at 0917 118 6347 and PPA Ubay at 0935 454 9264. Its publication date and original source URL are unknown; keep these as review candidates only until confirmed with the offices.
- The [Ubay MDRRM Office Facebook page](https://www.facebook.com/mdrrmoubay/) is an agency source, but exact current numbers and advisory dates still need human confirmation. Its [older Weebly contact page](https://mdrrmoubay.weebly.com/contact.html) lists different numbers; do not assume they are superseded without checking the newer official advisories.
- The [PNP Ubay Facebook page](https://www.facebook.com/p/PNP-Ubay-Municipal-Police-Station-100069289434677/) and [PNP telephone directory dated June 2022](https://pnp.gov.ph/wp-content/uploads/2022/07/PNP-TELEPHONE-DIRECTORY-as-of-JUNE-2022.pdf) need a current, human-checked resolution of the discrepancy.
- The [BFP R7 Ubay Fire Station Facebook page](https://www.facebook.com/share/18mrM44J2R/) identifies the office and gives a contact, but the additional fire-station number and any listed landlines still need confirmation from a current official source.
- The user-supplied provincial PDRRMO, TaRSIER dispatch, Red Cross Bohol, OCD Region VII, and Youth Development Office contacts need exact current source links and human review. The [OCD VII advisory from December 2021](https://www.philippine-embassy.org.sg/wp-content/uploads/AD2021-264-dated-20-December-2021.pdf) is historical and does not establish that its listed contacts remain active.
