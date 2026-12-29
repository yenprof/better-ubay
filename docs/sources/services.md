# Services — source register

Routes: `/services`, `/services/:slug`, `/ceb/services`, `/ceb/services/:slug`

Content: `content/services/*.json` — 10 draft `civil-registrar` service guides
(`status: "draft"`, `verification: "unverified"`, `reviewedBy: null`,
`lastReviewed: null`), listed publicly as "Not yet verified".

| Source ID | Title | Publisher | URL | Retrieved |
| --- | --- | --- | --- | --- |
| `lgu-ubay-citizens-charter` | Citizen's Charter (Revised 2023 Edition) — Municipal Ordinance No. 07, Series of 2024 | Municipality of Ubay | <http://www.lguubay.com/ARTA_CC_20240906.pdf> | 2026-12-29 |

All 10 draft service records cite `lgu-ubay-citizens-charter`; page references
are stored per record in `sourcePdfPages`. Linked office contacts are covered
under [`government-offices.md`](government-offices.md).
