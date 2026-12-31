# Services — source register

Routes: `/services`, `/services/:slug`, `/ceb/services`, `/ceb/services/:slug`;
feedback and complaints guidance: `/feedback-and-complaints`,
`/ceb/feedback-and-complaints`. `/services` groups visible listed service
records by office (all 21 listed offices with counts when unfiltered, matching
offices only when searching/filtering) using readable category labels while
preserving existing `q` and `category` URLs; office detail pages group linked
services under public, LGU staff, or barangay headings, public first. Offices
with no linked service show `No services listed in the Citizen's Charter` on
office detail and in unfiltered `/services` groups.

Content: `content/services/*.json` - 117 draft service guides across 17 offices
and 14 categories (16 `civil-registrar`, 4 `bplo`, 2 `engineering`, 3 `mdrrmo`,
8 `agriculture`, 4 `assessor`, 18 `mswdo`, 29 `health`, 3 `menro`,
6 `treasurer`, 3 `mayor`, 2 `vice-mayor`, 2 `sanggunian`, 4 `hrmdo`,
2 `budget`, 11 `accounting`, 1 `gso`); `status: "draft"`,
`verification: "unverified"`, `reviewedBy: null`, `lastReviewed: null`, listed
publicly as "Not yet verified".

| Source ID | Title | Publisher | URL | Retrieved |
| --- | --- | --- | --- | --- |
| `lgu-ubay-citizens-charter` | Citizen's Charter (Revised 2023 Edition) — Municipal Ordinance No. 07, Series of 2024 | Municipality of Ubay | <http://www.lguubay.com/ARTA_CC_20240906.pdf> | 2026-12-29 |

All 117 draft service records cite `lgu-ubay-citizens-charter`; page references
are stored per record in `sourcePdfPages` (actual PDF pages). The GSO record
`issuance-of-office-supplies` (PDF pp. 56–57 / printed pp. 54–55) also stores
`printedCharterPages`, `verificationStatus: "needs_office_confirmation"`,
`verificationNote`, `extractionDate`, `classification: "Simple"`,
`transactionType: "G2G – Government to Government"`, and client/agency step
details with printed personnel. Its `sourceNote` preserves the source caveats:
no printed TOTAL row (derived 45–55-minute sum), the blank fee cell beside
sub-action (c), and the section-divider "Internal Service" label. The GSO record sets `audience: "staff"` from the printed Department Heads / Internal Service audience; `audience` is an optional service schema field (`public`, `staff`, or `barangay`) defaulting to `public` for legacy records.

The `/feedback-and-complaints` page reproduces the Citizen's Charter feedback
and complaints mechanism (PDF pp. 173–174 / printed pp. 171–172) as guidance
only; it has no submission form and is not a service record. Linked office
contacts are covered under [`government-offices.md`](government-offices.md).
