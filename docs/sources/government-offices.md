# Government — Offices source register

Routes: `/government` (offices section), `/government/offices/:slug`,
`/ceb/government`, `/ceb/government/offices/:slug`. Office cards on
`/government` show service counts derived from listed service records; office
detail pages show office details then linked services grouped by audience
(public, LGU staff, barangay) with only non-empty groups rendered; offices
without a linked service show `No services listed in the Citizen's Charter`.

Content: all 21 draft office records are retained under `content/offices/*.json`
(`status: "draft"`, `verification: "unverified"`,
`verificationStatus: "needs_office_confirmation"`, `reviewedBy: null`,
`lastReviewed: null`), publicly listed as "Not yet verified"; 0 published.
`/government` groups them into the 17 `charter-directory` offices, 2
`charter-service-section` records (`bplo`, `menro`), and 2 `independent`
records (`peso`, `tourism`).

| Source ID | Title | Publisher | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- | --- |
| `lgu-ubay-citizens-charter` | Citizen's Charter (Revised 2023 Edition) — Municipal Ordinance No. 07, Series of 2024 | Municipality of Ubay | <http://www.lguubay.com/ARTA_CC_20240906.pdf> | 2026-12-29 | 17 directory offices from PDF p. 175 / printed p. 173 (`accounting`, `agriculture`, `assessor`, `budget`, `civil-registrar`, `engineering`, `gso`, `health`, `hrmdo`, `mayor`, `mdrrmo`, `mswdo`, `planning`, `sanggunian`, `secretary-sanggunian`, `treasurer`, `vice-mayor`) plus service-section records `bplo` (PDF p. 36 / printed p. 34) and `menro` (PDF p. 133 / printed p. 131; both address/phone `null`) |
| `peso-ubay-2026-facebook` | PESO UBAY - 2026 \| Facebook | PESO UBAY - 2026 (Facebook page) | <https://www.facebook.com/p/PESO-UBAY-2026-61588894888420/> | 2026-12-29 | `peso` — Public Employment Service Office (PESO) |
| `dole-ble-about-peso` | About PESO | Bureau of Local Employment (BLE), Department of Labor and Employment (DOLE) | <https://ble.dole.gov.ph/about-peso/> | 2026-12-29 | `peso` — Public Employment Service Office (PESO) |
| `ubay-tourism-facebook` | Ubay Tourism \| Facebook | Ubay Tourism (Facebook page) | <https://www.facebook.com/AtoNiUbay/> | 2026-12-29 | `tourism` — Ubay Tourism Office; maintainer-supplied address: `2nd Floor, Business One Stop Shop (BOSS) Building`, reported in Poblacion |

Notes:

- Charter-derived directory offices carry `sourcePdfPages: [175]`,
  `printedCharterPages: [173]`, and `extractionDate: "2026-12-31"`. Their
  public `address` values are normalized to a uniform floor/building format
  without `Poblacion` or municipality wording (`Ground Floor, Municipal Hall`,
  `2nd Floor, Municipal Hall`, `First Floor, Municipal Hall`,
  `Municipal Health Building`, `Ground Floor, Municipal Building`).
  `secretary-sanggunian` splits the grouped directory row (Vice Mayor /
  Sangguniang Bayan / Secretary to the Sanggunian), mirrors `vice-mayor` and
  `sanggunian` for contact fields (`09171063466`, `2nd Floor, Municipal Hall`,
  null email/website), Charter source pages, and directory/verification
  metadata, and sets `parentOfficeId: "sanggunian"`.
- `vice-mayor`, `sanggunian`, `secretary-sanggunian`, and `mdrrmo` share the
  printed number `09171063466` (the directory groups several offices on one
  row); confirm each line with the office.
- `gso` displays the uniform address `2nd Floor, Municipal Hall` and stores
  the exact printed `2nd Floor, Municipal Hall, Poblacion, Trinidad, Bohol`
  in `sourceAddress` as provenance only; `sourceAddress` is not displayed
  publicly. `verificationNote` flags that the source prints a different
  locality for office confirmation.
- The Charter's final List of Offices (PDF p. 175 / printed p. 173) has 15
  numbered rows; splitting row 2 (Vice Mayor / Sangguniang Bayan / Secretary
  to the Sanggunian) yields the 17 `charter-directory` records. Names,
  printed contacts, and addresses (normalized per the note above) were
  checked against that page on 2027-01-02.
- `bplo` and `menro` are Charter service sections only (PDF p. 36 /
  printed p. 34 and PDF p. 133 / printed p. 131 respectively), not entries in
  the final List of Offices. Both have `address: null` and `phone: null`
  (shown as "Not yet verified") pending office confirmation.
- `bplo` was reclassified from `charter-directory` to
  `charter-service-section` on 2027-01-02 after verifying the final List of
  Offices; its earlier p. 175/173 directory citation was incorrect.
- `peso` address, phone, email, and website fields remain `null`; Tourism's
  address is maintainer-supplied from its cited Facebook page and normalizes
  to `2nd Floor, Business One Stop Shop (BOSS) Building` (maintainer reports
  the location as Poblacion). Phone, email, and website remain `null`; both offices still
  need confirmation before publishing. The BLE "About PESO" page returned HTTP 403 on direct
  fetch; metadata was taken from its indexed title and URL.
- All 21 records remain `status: "draft"`, `verification: "unverified"`, and
  `needs_office_confirmation`; no extracted Charter record is marked
  `office_confirmed`.
