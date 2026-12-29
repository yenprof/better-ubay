# Emergency — source register

Routes: `/emergency`, `/ceb/emergency` (emergency contacts also appear in the
site-wide emergency strip)

Content: 10 published Ubay agency contacts under `content/emergency/*.json`
(`status: "published"`, `reviewedBy: "yenprof"`,
`lastReviewed: 2026-12-28T12:44:07.487Z`, 180-day review cycle).

| Source ID | Title | Publisher | URL | Retrieved | Used by |
| --- | --- | --- | --- | --- | --- |
| `ubay-emergency-hotline-directory-2026` | Ubay Emergency Hotline Directory | Municipality of Ubay, reviewed by Better Ubay | <https://www.facebook.com/municipalityofubay/posts/pfbid02oKhUpvZD9sYGvbo3tVCjtBvg2Vgcz6LqguRKLs3SZGKxm2QuJ3UacbzJohJkGyanl?rdid=mXGdLUALJm0iBYZY#> | 2026-12-28 | All 10 published Ubay emergency contact records (`boheco-ii`, `coast-guard-ubay`, `fire-station-ubay`, `mdrrmo-ubay`, `pnp-ubay`, `ppa-ubay`, `rhu-i-fatima`, `rhu-ii-san-pascual`, `tarsier-117-ubay`, `uwasco`) |

National hotlines shown on the emergency page are defined in
`src/data/emergencyContacts.ts` rather than `content/sources/`:

- `911` — [Philippine Government eHotlines directory](https://ehotlines.e.gov.ph/)
- `8888` — [Presidential Communications Office](https://pco.gov.ph/news_releases/govt-launches-emergency-complaints-hotlines/)
  and [Philippine Information Agency](https://pia.gov.ph/news/arta-urges-citizens-to-assert-right-to-timely-transparent-government-services/)

Both national entries keep `humanReviewPending: true` and await a second human
review, per [`../editorial-policy.md`](../editorial-policy.md). Other pending
or conflicting emergency sources are listed in
[`../data-collection.md`](../data-collection.md).
