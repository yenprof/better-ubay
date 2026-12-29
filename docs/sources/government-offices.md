# Government — Offices source register

Routes: `/government` (offices section), `/government/offices/:slug`,
`/ceb/government`, `/ceb/government/offices/:slug`

Content: 20 draft office records under `content/offices/*.json`
(`status: "draft"`, `verification: "unverified"`, `reviewedBy: null`,
`lastReviewed: null`), publicly listed as "Not yet verified"; 0 published.

| Source ID | Title | Publisher | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- | --- |
| `lgu-ubay-citizens-charter` | Citizen's Charter (Revised 2023 Edition) — Municipal Ordinance No. 07, Series of 2024 | Municipality of Ubay | <http://www.lguubay.com/ARTA_CC_20240906.pdf> | 2026-12-29 | 18 office records from PDF p. 175 (`accounting`, `agriculture`, `assessor`, `bplo`, `budget`, `civil-registrar`, `engineering`, `gso`, `health`, `hrmdo`, `mayor`, `mdrrmo`, `menro`, `mswdo`, `planning`, `sanggunian`, `treasurer`, `vice-mayor`) |
| `peso-ubay-2026-facebook` | PESO UBAY - 2026 \| Facebook | PESO UBAY - 2026 (Facebook page) | <https://www.facebook.com/p/PESO-UBAY-2026-61588894888420/> | 2026-12-29 | `peso` — Public Employment Service Office (PESO) |
| `dole-ble-about-peso` | About PESO | Bureau of Local Employment (BLE), Department of Labor and Employment (DOLE) | <https://ble.dole.gov.ph/about-peso/> | 2026-12-29 | `peso` — Public Employment Service Office (PESO) |
| `ubay-tourism-facebook` | Ubay Tourism \| Facebook | Ubay Tourism (Facebook page) | <https://www.facebook.com/AtoNiUbay/> | 2026-12-29 | `tourism` — Ubay Tourism Office |

Notes:

- `peso` and `tourism` have unknown address, phone, email, and website fields
  set to `null` (shown as "Not yet verified"); confirm from verified sources
  before publishing. The BLE "About PESO" page returned HTTP 403 on direct
  fetch; metadata was taken from its indexed title and URL.
