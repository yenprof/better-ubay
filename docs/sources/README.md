# Section source registers

These files record which source records from `content/sources/` back each public
section. The JSON files under `content/sources/` remain the canonical source
metadata; each content record cites its sources through `sourceIds`. Update the
matching register here whenever a section's sources or cited records change.

No source, no publish. Unknown civic facts remain `null` and display as
"Not yet verified". All source records are also listed on the `/sources` page.

| Section | Public routes | Register |
| --- | --- | --- |
| Home | `/`, `/ceb` | [home.md](home.md) |
| Services | `/services`, `/services/:slug`, `/ceb/services`, `/ceb/services/:slug` | [services.md](services.md) |
| Government — Officials | `/government`, `/ceb/government` | [government-officials.md](government-officials.md) |
| Government — Offices | `/government`, `/government/offices/:slug`, `/ceb/government`, `/ceb/government/offices/:slug` | [government-offices.md](government-offices.md) |
| Barangays | `/barangays`, `/barangays/:slug`, `/ceb/barangays`, `/ceb/barangays/:slug` | [barangays.md](barangays.md) |
| Emergency | `/emergency`, `/ceb/emergency` | [emergency.md](emergency.md) |
| Transparency | `/transparency`, `/transparency/:slug`, `/ceb/transparency`, `/ceb/transparency/:slug` | [transparency.md](transparency.md) |
| News / Notices | `/news`, `/ceb/news` | [news.md](news.md) |

Pending or unverified collection candidates are tracked in
[`../data-collection.md`](../data-collection.md).
