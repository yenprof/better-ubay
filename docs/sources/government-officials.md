# Government — Officials source register

Routes: `/government` (officials section), `/ceb/government`

Content: 15 municipal official records under `content/officials/*.json`
(12 published, 3 archived with `supersededBy` for the July 2026 succession).
The 44 published Punong Barangay records in the same collection are displayed
on `/barangays`; see [`barangays.md`](barangays.md).

| Source ID | Title | Publisher | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- | --- |
| `dilg-bohol-lgus` | DILG Bohol Province Local Government Units Directory | DILG Bohol Province | <https://dilgbohol.com/LGUs> | 2026-12-28 | Original 12 municipal official records |
| `ubay-2026-succession-confirmation` | Ubay 2025-2028 term dates and July 2026 succession record (maintainer review) | Better Ubay maintainer confirmation (yenprof) | None (link-less) | 2026-12-28 | Original 12 municipal official records (term dates and succession) |
| `ubay-2026-sb-roster` | Ubay Sangguniang Bayan roster and appointments (maintainer-supplied, December 2026) | Better Ubay maintainer confirmation (yenprof) | None (link-less) | 2026-12-29 | 3 additions: `sb-member-mansueto-diangco`, `ex-officio-sb-member-renildo-mendez-valleser`, `ex-officio-sb-member-john-phillip-s-nebria` |
| `ubay-municipality-facebook-renildo-valleser-2027` | Facebook post — Renildo M. Valleser | Municipality of Ubay (Facebook page) | <https://www.facebook.com/municipalityofubay/posts/padayon-sa-ligdong-nga-serbisyo-para-sa-mga-ubayano-hon-renildo-m-valleser-of-ba/1249763437184103/> | 2027-01-01 (URL supplied by maintainer; page not fetched) | `ex-officio-sb-member-renildo-mendez-valleser` — supplied term `2025 - 2028` |
| `ubay-sk-federation-facebook-2027` | SK Federation of Ubay \| Facebook | SK Federation of Ubay (Facebook page) | <https://www.facebook.com/sk.fed.ubay/> | 2027-01-01 (URL supplied by maintainer; page not fetched) | `ex-officio-sb-member-john-phillip-s-nebria` — supplied term `2023 - 2028` |
| `ubay-municipality-facebook-elected-leaders-2025` | Congratulations to the newly elected leaders of Ubay, Bohol for 2025 to 2028 | Municipality of Ubay (Facebook page) | <https://www.facebook.com/municipalityofubay/posts/congratulations-to-the-newly-elected-leaders-of-ubay-bohol-for-2025-to-2028-your/1135282371965544/> | 2027-01-01 (URL supplied by maintainer; page not fetched) | `sb-member-facundo-jr-dela-pena-gavas` |

Notes:

- The two maintainer-confirmation sources are hidden from public official
  source lists on `/government` (`internalOfficialSourceIds` in
  `src/app/routes/government.tsx`); the supplied Facebook URLs are displayed.
- `Chairmanship` values and exact ex-officio term dates remain "Not yet
  verified". The supplied year-only ranges display from `termText`; see
  [`../data-collection.md`](../data-collection.md) for pending items.
