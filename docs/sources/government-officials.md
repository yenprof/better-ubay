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

Notes:

- The two maintainer-confirmation sources are hidden from public official
  source lists on `/government` (`internalOfficialSourceIds` in
  `src/app/routes/government.tsx`).
- `Chairmanship` values and ex-officio term dates remain "Not yet verified";
  see [`../data-collection.md`](../data-collection.md) for pending items.
